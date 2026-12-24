// The death of Avela in Ralena's memory (055zzzl) with the real wound on him (055zzzzzj). Jessie, 24 Dec 2026: "make sure that in the scene that Avela
// dies that you can see the blood mechanics shown". Played on the virtual Xbox pad: she runs on the stick and fights on A.
// The scene is slow to draw here, so each drawn frame moves its clock by a fixed step: what is checked is the scene, not this machine.
// Run from the repository root: ISLAND_SEED=905357006 node tests/avela.cjs      Pictures go in qa/avela/.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve(process.env.GAME||'game'),OUT=process.env.OUT||'qa/avela',SHOTS=process.env.SHOTS!=='0';
const mime={'.js':'text/javascript','.mp4':'video/mp4','.m4a':'audio/mp4','.html':'text/html','.css':'text/css','.json':'application/json'};
const server=http.createServer((q,s)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname));if(!f.startsWith(root+path.sep)){s.writeHead(403);return s.end()}
  fs.readFile(f,(e,b)=>{if(e){s.writeHead(404);return s.end()}s.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');s.end(b)})});
const kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},+(process.env.TMO||900)*1000);
(async()=>{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let bad=0;const errs=[],T0=Date.now();
  const check=(n,ok,x)=>{console.log((ok?'PASS ':'FAIL ')+n+(x!==undefined?'  '+JSON.stringify(x):'')+'  @'+((Date.now()-T0)/1000|0)+'s');if(!ok)bad++};
  const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  try{
    const ctx=await browser.newContext({viewport:{width:+(process.env.W||1040),height:+(process.env.H||620)},serviceWorkers:'block'});await pad.install(ctx);
    // a locked pointer makes this headless browser post mouse moves for ever, and a frame then takes most of a minute
    await ctx.addInitScript(()=>{Element.prototype.requestPointerLock=function(){return Promise.resolve()};Document.prototype.exitPointerLock=function(){}});
    await ctx.addInitScript(v=>{window.__seed=v},+(process.env.ISLAND_SEED||905357006));
    await ctx.addInitScript(()=>{window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:+(window.__q||1),reduce:true}));
      const id=setInterval(()=>{if(!window.__fix111)return;clearInterval(id);__fix111.ev(`const originalRender=render;render=function(){if(window.__paint>0){window.__paint--;originalRender()}};
        const make=HH.ralenaMemory.create;HH.ralenaMemory.create=function(island){const m=make(island),step=m.step;window.__m16=m;
          m.step=(dt,g,press,tap,release)=>{if(!window.__drive)return step(dt,g,press,tap,release);if(window.__adv>0){const d=window.__adv;window.__adv=0;step(d,g,press,tap,release);window.__ack=1}else step(0,g,press,tap,release)};return m}`)},10)});
    const page=await ctx.newPage(),errors=errs;page.on('pageerror',e=>{console.log('pageerror',e.message);errors.push(e.message)});
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s),J=async s=>JSON.parse(await ev('JSON.stringify('+s+')'));
    const paint=async(n=1)=>{await page.evaluate(n=>window.__paint=n,n);await page.waitForFunction(()=>!(window.__paint>0),null,{timeout:120000,polling:16})};
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:200000});
    await pad.choose(page,'The Story','#screen');await page.waitForSelector('#secondKnock');await pad.press(page,pad.A,95);await page.waitForSelector('#screen [data-own16]');await pad.choose(page,'^No','#screen');
    await page.waitForSelector('#table16',{timeout:200000});await page.evaluate(()=>{window.__drive=1;window.__adv=0});console.log('table @'+((Date.now()-T0)/1000|0)+'s');
    await ev('HH.birthday16.advanceTo(217)');await page.waitForFunction(()=>__fix111.ev('HH.birthday16.trace().inside'),null,{timeout:120000});
    check('the memory begins with no blood anywhere',await ev('HH.wounds16.mem.size===0&&!BLEED16.live'));
    // Her voice would drive the clock (055zzzl follows the recording): with the sound held, each step moves it by what it is given.
    await ev('AC.suspend(),AC.resume=()=>Promise.resolve(),0');
    const clock=()=>ev('__m16.clock');
    // move the scene on by dt and draw it
    const go=async(to,dt)=>{for(let n=0;n<900;n++){const c=await clock(),done=await ev('__m16.finished');if(done||c>=to-1e-4)return c;const d=Math.min(dt,to-c+.0005);await page.evaluate(d=>{window.__ack=0;window.__adv=d},d);await page.waitForFunction(()=>window.__ack===1,null,{timeout:60000,polling:8});const w=Date.now();await paint();if(process.env.LOG)console.log('   t',c.toFixed(2),'drawn in',Date.now()-w,'ms')}return clock()};
    const shot=async n=>{if(!SHOTS)return;await paint();fs.mkdirSync(OUT,{recursive:true});await page.screenshot({path:path.join(OUT,n+'.jpg'),type:'jpeg',quality:88,timeout:120000});console.log('shot',n)};
    const st=()=>J(`(()=>{const W=HH.wounds16,B=HH.blood16,L=HH.bleed16,f=HH.avela16.who.Husband,r=HH.avela16.who.Raider,u=f&&f.dna.uid,q=u!=null&&W.by.get(u),b=u!=null&&B.by.get(u),rb=r&&B.by.get(r.dna.uid);
      const pools=L.list.filter(s=>s.m16&&s.p),V=L.list.filter(s=>s.m16).reduce((a,s)=>a+s.V,0);
      return{t:+__m16.clock.toFixed(2),err:[AVELA16.err,BLEED16.err,BLOOD16.err,WOUND16.err,WMOTION16.err].filter(Boolean),wound:q&&q.w[0]?[q.w[0].z,q.w[0].k,q.w[0].ves]:null,loss:q?+q.loss.toFixed(3):0,dead:!!(q&&q.dead),jets:BLEED16.jets,air:L.live,on:b?B.sum(u):0,raider:rb?B.sum(r.dna.uid):0,
        sand:Math.round(V),biggest:+pools.reduce((a,s)=>Math.max(a,s.R),0).toFixed(3),kinds:[...new Set(L.list.filter(s=>s.m16).map(s=>L.NAME[s.k]))],shot:__m16.trace().shot}})()`);
    const say=async()=>{const s=await st();console.log('  ',JSON.stringify(s));return s};
    /* the opening six seconds run on their own clock */
    /* a slow computer turns the finishing pass off by itself; the pictures are to show the scene as it is meant to look */
    await ev('S.autoPerf=false,perfApply(),1');
    console.log('prelude',await ev('__m16.trace().prelude'));
    for(let i=0;i<90;i++){if(await ev('__m16.trace().prelude<=0'))break;await page.evaluate(()=>{window.__ack=0;window.__adv=.25});await page.waitForFunction(()=>window.__ack===1,null,{polling:8})}
    await go(2.7,.5);await go(3.9,.2);const a=await say();check('until the blade there is none',!a.wound&&a.on===0&&a.sand===0);
    await go(4.35,.05);await shot('1-the-cut');await go(4.95,.05);const b=await say();await shot('2-his-hands');
    check('the cut opens an artery at his throat',!!b.wound&&b.wound.join()==='neck,cut,artery',b.wound);check('it comes out in beats and flies',b.jets>0&&(b.air>0||b.sand>0||b.on>0),{jets:b.jets,air:b.air});
    check('his own chest and hands take it',b.on>400,b.on);check('so does the hand that held the blade',b.raider>60,b.raider);
    await go(5.35,.05);await shot('3-between-his-fingers');await go(9.55,.2);await go(11.3,.12);const c=await say();await shot('4-on-the-black-sand');
    check('low on the sand beside him, for two seconds',c.shot==='sand',c.shot);
    check('it goes into the black sand under him',c.sand>25000&&c.kinds.includes('black sand'),{sand:c.sand,r:c.biggest,kinds:c.kinds});
    await pad.axis(page,1,-1);await go(12.5,.12);await shot('5-from-where-she-stands');
    check('she can see him lying there: nothing of the ground is in the way',await ev(`(()=>{const a=HH.avela16.who.Husband;let m=9;for(let t=.06;t<.9;t+=.03)m=Math.min(m,camEy+(a.y+.3-camEy)*t-c117Gy(camEx+(a.x-camEx)*t,camEz+(a.z-camEz)*t));return +m.toFixed(2)})()`).then(v=>{console.log('   clear by',v,'m');return v>.2}));
    // Jessie, 24 Dec: "You should be able to see the man who killed avela rowing away as the pale ones come"
    const boat=()=>J(`(()=>{const m=__m16,s=m.skiff,r=C117.cast.find(a=>a.who==='Raider'),f=HH.avela16.who.Husband,p=C117.cast.filter(a=>a.pale);let hid=0;if(r)for(let t=.05;t<.97;t+=.02){const x=camEx+(r.x-camEx)*t,y=camEy+(r.y+.7-camEy)*t,z=camEz+(r.z-camEz)*t;if(y<c117Gy(x,z))hid++;for(const q of treeCanopies)if(!q.felled&&Math.hypot(q.x-x,q.z-z)<.45)hid++}
      return{on:s.on,rows:!!r&&r.pose==='oars16',steel:!!(r&&r.held),off:r?+Math.hypot(r.x-f.x,r.z-f.z).toFixed(1):0,cam:r?+Math.hypot(r.x-camEx,r.z-camEz).toFixed(1):0,deep:r?+(W117()-c117Gy(r.x,r.z)).toFixed(2):0,hid,pale:p.length,near:p.filter(a=>Math.hypot(a.x-f.x,a.z-f.z)<1.4).length,shot:m.trace().shot}})()`);
    await go(18.7,.2);await go(21.6,.2);const o1=await boat();console.log('  ',JSON.stringify(o1));check('he is at his oars on open water when the first of the Pale come',o1.on&&o1.rows&&!o1.steel&&o1.deep>.4&&o1.pale===5,o1);
    const d=await say();await shot('6-while-she-runs');check('and more while she runs to him',d.sand>c.sand*1.25&&d.loss>c.loss,{from:c.sand,to:d.sand,loss:[c.loss,d.loss]});
    await go(26.8,.2);const e=await say();check('his heart stops before the Pale reach him',e.dead);
    await go(28.6,.2);const o2=await boat();await shot('6b-he-rows-away');check('one shot has them both: the Pale at Avela and the man who killed him rowing away',o2.shot==='oars'&&o2.rows&&o2.near>=2&&o2.off>o1.off&&o2.hid===0&&o2.cam<22,o2);
    check('no straight line of blood stands on the open sand',await ev(`HH.bloodThings16.list.filter(s=>Math.abs(s.ny)<.01&&surfY(s.x+s.nx*.05,s.z+s.nz*.05)!=null&&surfY(s.x-s.nx*.05,s.z-s.nz*.05)!=null&&Math.abs(surfY(s.x+s.nx*.05,s.z+s.nz*.05)-surfY(s.x-s.nx*.05,s.z-s.nz*.05))<.4).length===0`));
    await pad.axis(page,1,0);await go(31.5,.3);await go(33.5,.3);const f=await say();await shot('7-the-pale');check('no beat is left in it after that',f.jets===e.jets,{at:e.jets,now:f.jets});check('and it stood on the sand, coming faster than sand can drink',f.biggest>.09&&f.sand>c.sand*4,{r:f.biggest,sand:[c.sand,f.sand]});
    await go(38.86,.4);const g=await say();await go(38.96,.05);await go(39.2,.04);const h=await say();await shot('8-the-cut-again');
    check('the hotspot is the first moment again: a fresh cut',!!h.wound&&h.loss<.05&&h.on<g.on,{before:g.on,now:h.on,loss:h.loss});check('and the sand is clean in it',await ev('BLEED16.hush===true'));
    await go(39.9,.05);const i=await say();check('then everything is as it was',i.on>=g.on*.9&&i.dead&&!(await ev('BLEED16.hush')),{before:g.on,after:i.on});
    await go(69.4,1.2);await go(71.5,.3);const j=await say();await shot('9-last-look');
    const o3=await boat();check('at her last look he is still out there, far off',o3.rows&&o3.off>40,o3);
    check('the Pale have it on their hands and mouths',await ev(`[0,1,2,3,4].filter(i=>{const p=HH.avela16.who['Pale '+i];return p&&HH.blood16.by.get(p.dna.uid)&&HH.blood16.sum(p.dna.uid)>100}).length>=3`));
    const save=await J(`(()=>{const d={};HH.run?0:0;const L=HH.wounds16.mem;return{mem:L.size,ids:[...L]}})()`);
    await go(84,1.5);for(let k=0;k<12&&!(await ev('__m16.finished'));k++){await page.evaluate(()=>{window.__ack=0;window.__adv=1});await page.waitForTimeout(120);await paint()}await paint(2);
    const z=await J(`({mem:HH.wounds16.mem.size,left:HH.bleed16.list.filter(s=>s.m16).length+HH.bloodThings16.list.filter(s=>s.m16).length,w:${JSON.stringify(save.ids)}.filter(u=>HH.wounds16.by.has(u)||HH.blood16.by.has(u)).length,air:HH.bleed16.live,live:AVELA16.live,ended:AVELA16.ended,rate:BLEED16.rate,given:BLEED16.given===undefined})`);
    check('when the memory ends nothing of it is left on the island',save.mem>=7&&z.mem===0&&z.left===0&&z.w===0&&z.air===0&&!z.live,z);
    check('no errors in the blood',(await st()).err.length===0,(await st()).err);
  }catch(e){console.log('FAIL threw',String(e&&e.stack||e).slice(0,700));bad++}
  check('no page errors',!errs.length,errs);clearTimeout(kill);await browser.close();server.close();console.log(bad?'SOME CHECKS FAILED':'ALL PASS');process.exit(bad?1:0)})();
