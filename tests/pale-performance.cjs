/* Real WebGL rig integration: captured poses, transitions, safety gates and per-finger matrices.
   CHROMIUM_PATH=/usr/bin/chromium SHOTS=/tmp/pale-shots node tests/pale-performance.cjs */
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), http = require('node:http');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '../game');
const shots = process.env.SHOTS || '/tmp/pale-performance'; fs.mkdirSync(shots,{recursive:true});
const server = http.createServer((req,res) => {
  const file = path.resolve(ROOT, '.' + new URL(req.url,'http://localhost').pathname);
  if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file,(err,data) => { if(err){res.writeHead(404);return res.end();}
    const type = {'.js':'text/javascript','.html':'text/html','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'}[path.extname(file)];
    res.writeHead(200,{'Content-Type':type || 'application/octet-stream'});res.end(data); });
});
(async () => {
  let browser;
  try {
    await new Promise(r=>server.listen(0,'127.0.0.1',r));
    browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || '/usr/bin/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
    const ctx=await browser.newContext({viewport:{width:1000,height:800},serviceWorkers:'block'});
    await ctx.addInitScript(()=>{window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,quality:1}));});
    const page=await ctx.newPage(),errors=[]; page.on('pageerror',e=>errors.push(e.message));
    await page.goto(`http://127.0.0.1:${server.address().port}/index.html?charlab&pale=watch`,{timeout:120000});
    await page.waitForFunction(()=>window.CHARLAB?.ready && window.__paleCapture?.applied>1,null,{timeout:120000});
    const report=await page.evaluate(()=>window.__fix111.ev(`(() => {
      const C=PALE_CAPTURE, finite=q=>Object.values(q).every(Number.isFinite), out={};
      out.samples=C.clips.map(name=>{const c=PALE_CAPTURE_DATA.clips[name];for(let t=0;t<=c.duration;t+=1/60)if(!finite(C.sample(name,t)))throw Error('nonfinite '+name);return {name,duration:c.duration,frames:c.frames.length};});
      for(const name of ['watch','stalk','grin']) {const d=PALE_CAPTURE_DATA.clips[name].duration,a=C.sample(name,d-.0001,true),b=C.sample(name,0,true);if(Math.max(...Object.keys(a).map(k=>Math.abs(a[k]-b[k])))>.01)throw Error('loop seam '+name);}
      const dn={uid:4321},normal={face:{smile:.5}};if(C.prepare(dn,normal,0,false)!==null||normal.paleCapture)throw Error('human modified');
      for(const phase of ['reaction','carry','snatch','evade','retreat']) {const o={pale:{act:{phase}},face:{}};if(C.prepare(dn,o,0,false))throw Error('unsafe '+phase);}
      for(const face of [{dead:1},{lid:1}])if(C.prepare(dn,{face,pale:{act:{phase:'idle'}}},0,false))throw Error('dead/sleeping modified');
      const walk={pale:{look:.2,act:{phase:'stalk'}},face:{}};C.prepare(dn,walk,1,false);
      const pose=()=>({la:0,ra:0,lf:0,rf:0,lz:0,rz:0,P0:[.9,0,0,0],T1:[0,0,0],H1:[0,0,0],m:.8,sw:.3,ph:1,legs:null});
      const A=pose();A.legs=[0,0,0,0];HH.run('poseBones:pose',A,{legLen:.9},dn,walk);if(A.legs!==null)throw Error('old sliding pose survived');
      if(!walk.paleCaptureHands?.every(h=>h.length===20 && h.every(Number.isFinite)))throw Error('missing fingers');
      for(const attack of ['rakeLeft','rakeRight','overhead','doubleClaw','lunge']) {const o={pale:{act:{phase:'strike',attack,k:.12/.28}},face:{}};C.prepare({uid:12},o,1,false);if(o.paleCapture.body!==['rakeLeft','rakeRight'].includes(attack))throw Error('wrong attack override');}
      const g=PALE_CAPTURE_DATA.clips.grin.frames,gi=PALE_CAPTURE_DATA.keys.indexOf('grin');out.grinRange=[Math.min(...g.map(f=>f[gi])),Math.max(...g.map(f=>f[gi]))];
      if(out.grinRange[1]-out.grinRange[0]<.2)throw Error('grin is frozen');
      out.err=C.err;out.applied=C.applied;return out;
    })()`));
    console.log(JSON.stringify(report,null,2)); assert.equal(report.err,null);
    for(const [clip,time,view] of [['watch',4,'full'],['stalk',1.4,'full'],['grin',4.2,'head'],['rakeLeft',.8,'full'],['rakeRight',.8,'full'],['surge',1.4,'upper'],['beckon',1.2,'hands']]) {
      await page.evaluate(({clip,time,view})=>{__paleCapture.lab.clip=clip;__paleCapture.lab.time=time;CHARLAB.view=view;}, {clip,time,view});
      await page.waitForFunction(()=>CHARLAB.frames>2); await page.waitForTimeout(450);
      const bones=await page.evaluate(()=>({err:__paleCapture.err,ok:CHARLAB.people[0].B && [...CHARLAB.people[0].B].every(Number.isFinite),hands:__fix111.ev('({built:BHANDS.built,err:BHANDS.err,n:BFACE.n})')}));
      assert.equal(bones.err,null); assert.ok(bones.ok); assert.equal(bones.hands.err,null);
      await page.screenshot({path:path.join(shots,clip+'.png')});
    }
    // Controls actually select and scrub the rendered performance.
    await page.getByLabel('Performance',{exact:true}).selectOption('rakeLeft');
    await page.getByLabel('Performance time',{exact:true}).fill('0.7');
    assert.equal(await page.evaluate(()=>__paleCapture.lab.time),.7);
    const entity = await page.evaluate(()=>__fix111.ev(`(() => {
      const e={type:'husk',def:MOBS.husk,x:0,y:0,z:0,yaw:0,anim:0,hp:80,rnd:.25};
      const out=[];
      for(const state of [null,{phase:'wind',attack:'rakeLeft',t:.3,wind:.55,side:1},{phase:'strike',attack:'rakeRight',t:.12,side:-1}]) {
        e._pale63=state;const before=PALE_CAPTURE.applied,n=HU.q.length;
        cannibalDraw(e,0,1,1,0);
        const q=HU.q[HU.q.length-1];if(!q || HU.q.length<=n || !q.o.pale?.act)throw Error('Pale not queued');
        const phase=q.o.pale.act.phase;flushHumans();
        if(PALE_CAPTURE.applied<=before)throw Error('entity renderer bypassed capture');
        out.push(phase);
      }
      e.hitT=.2;e.hitDur=.36;e.hitKind='body';const before=PALE_CAPTURE.applied;
      cannibalDraw(e,0,1,1,0);flushHumans();if(PALE_CAPTURE.applied!==before)throw Error('captured a hit reaction');
      return {phases:out,err:PALE_CAPTURE.err};
    })()`));
    assert.equal(entity.err,null); assert.deepEqual(entity.phases,['idle','wind','strike']);console.log('entity renderer',JSON.stringify(entity));
    assert.deepEqual(errors,[]); console.log('PASS measured tracks, loop seams, safety gates, live gait, combat selection, WebGL bones and studio controls');
  } finally {if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
