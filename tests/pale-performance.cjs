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
    const face=await page.evaluate(()=>__fix111.ev(`(() => {
      const F=PALE_FACE_CAPTURE,D=PALE_FACE_DATA,out={channels:D.keys.length-3,frames:D.frames,detected:D.detected,shapes:BFACE.n};
      if(out.channels!==52||D.detected!==667)throw Error('capture coverage/channel count');
      for(const name of F.clips)for(let t=0;t<D.clips[name].duration;t+=1/60)if(Object.values(F.sample(name,t)).some(v=>!Number.isFinite(v)))throw Error('face track nonfinite');
      const q=F.sample('faceSmile',2.4),mapped=F.map(q,true),fallback=F.map(q,false);
      if(mapped.smileL===mapped.smileR)throw Error('mouth sides coupled');
      if(mapped.browUpL===mapped.browUpR)throw Error('brows coupled');
      if(mapped.smileL===0||fallback.smile<=0||fallback.grin<=0)throw Error('fallback lost smile');
      if(BFACE.n!==56 || BFACE.err)throw Error('detailed face shader failed '+BFACE.err);
      const raw=F.performance('faceSmile',1.9,false,3),original=F.sample('faceSmile',1.9);
      if(JSON.stringify(raw)!==JSON.stringify(original))throw Error('reference timing modified');
      const heightened=F.performance('faceSmile',1.9,true,3);
      for(const key of D.keys)if(key!=='mouthSmileLeft'&&key!=='mouthSmileRight'&&heightened[key]!==raw[key])throw Error('unrequested facial distortion '+key);
      out.asymmetry={smileL:mapped.smileL,smileR:mapped.smileR,browL:mapped.browUpL,browR:mapped.browUpR};
      return out;
    })()`));console.log('face capture',JSON.stringify(face));
    const encounters=await page.evaluate(()=>__fix111.ev(`(() => {
      const step=PALE_ENCOUNTERS.step,base={safe:true,distance:5,canBack:true,variant:1,now:10,dt:.1},s={};
      if(step(s,base).speed<=0)throw Error('no approach');
      let c=step(s,{...base,distance:3.5});if(c.speed!==0)throw Error('no hesitation');
      for(let n=0;n<10;n++)c=step(s,{...base,distance:3.5});
      if(c.phase!=='wave'||c.speed!==0)throw Error('wave not held');
      for(let n=0;n<44;n++)c=step(s,{...base,distance:3.5});
      if(c.phase!=='backstep'||c.speed>=0)throw Error('no backwards motion');
      c=step(s,{...base,distance:4,canBack:false});if(c.phase!=='stalk'||c.speed<2)throw Error('unsafe retreat not cancelled');
      if(step(s,{...base,distance:2.6})!==null)throw Error('attack AI not released');
      if(step({}, {...base,variant:0})!==null)throw Error('direct attacker delayed');
      for(const safe of [false])if(step({phase:'wave',t:1},{...base,safe})!==null)throw Error('unsafe gesture');
      const o={pale:{look:0,act:{phase:'backstep',t:1,performed:true}},face:{}};
      const C=PALE_CAPTURE;C.prepare({uid:99},o,2,false);if(o.paleCapture.clip!=='backstep')throw Error('wrong backstep take');
      const A={la:0,ra:0,lf:0,rf:0,lz:0,rz:0,P0:[.9,0,0,0],T1:[0,0,0],H1:[0,0,0],m:.6,legs:null,sw:0};
      HH.run('poseBones:pose',A,{legLen:.9},{uid:99},o);
      if(!A.legs || !o.paleCapturePlant || A.legs.some(v=>!Number.isFinite(v)))throw Error('backsteps lack measured legs/planting');
      return {approach:true,wave:true,backstep:true,direct:true,interruption:true,planting:true};
    })()`));console.log('encounters',JSON.stringify(encounters));
    const movement=await page.evaluate(()=>__fix111.ev(`(() => {
      const saved={lawLOS,groundY,waterAt};
      try {
        lawLOS=()=>true;groundY=()=>-1;waterAt=()=>false;
        const e={type:'husk',def:MOBS.husk,cdna:{uid:1},prov:1,hostile:true,x:P.x+5,y:0,z:P.z,yaw:0,hp:80};
        const tick=(lit=false)=>hh31PaleFight(e,Math.hypot(P.x-e.x,P.z-e.z),P.x-e.x,P.z-e.z,.1,lit,.1);
        tick();if(!(e.wantSp>0 && e.dirx<0))throw Error('entity not approaching');
        e.x=P.x+3.5;for(let n=0;n<11;n++)tick();
        if(paleState63(e,0).phase!=='wave'||e.wantSp!==0)throw Error('entity not waving');
        for(let n=0;n<44;n++)tick();
        if(paleState63(e,.5).phase!=='backstep'||e.dirx<=0||!e._faceP)throw Error('entity not backing away facing player');
        const x=e.x;groundY=()=>-10;tick();
        if(e.dirx>=0||e.x!==x)throw Error('unsafe backward path or teleport');
        tick(true);if(paleState63(e,0).performed)throw Error('performed sequence overrides light response');
        return {approach:true,wave:true,backwards:true,facesPlayer:true,cliffStops:true,noTeleport:true,lightInterrupts:true};
      } finally {lawLOS=saved.lawLOS;groundY=saved.groundY;waterAt=saved.waterAt;}
    })()`));console.log('movement',JSON.stringify(movement));
    for(const [clip,time,view] of [['watch',4,'full'],['stalk',1.4,'full'],['backstep',2,'full'],['grin',4.2,'head'],['rakeLeft',.8,'full'],['rakeRight',.8,'full'],['surge',1.4,'upper'],['beckon',1.2,'hands'],['faceRecognition',3.2,'head'],['faceSmile',2.4,'head'],['faceFade',5.5,'head']]) {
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
    await page.getByLabel('Reference timing',{exact:true}).check();
    assert.equal(await page.evaluate(()=>__paleCapture.lab.reference),true);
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
    const isolation=await page.evaluate(()=>__fix111.ev(`(() => {
      const pr=huProg(),dn=CHARLAB.people[0].dn;
      gl.useProgram(pr.p);
      faceUniforms(pr,dn,36,{face:{}});
      return {active:gl.getUniform(pr.p,pr.u.uFaceA)[3],err:BFACE.err};
    })()`));assert.equal(isolation.active,0);assert.equal(isolation.err,null);
    await page.close(); // Release the first software WebGL renderer before the phone fallback.
    const limited=await browser.newContext({viewport:{width:844,height:390},serviceWorkers:'block'});
    await limited.addInitScript(()=>{
      window.__HH_TEST=1;
      for(const type of [window.WebGLRenderingContext,window.WebGL2RenderingContext])if(type){const get=type.prototype.getParameter;type.prototype.getParameter=function(p){const v=get.call(this,p);return p===this.MAX_TEXTURE_SIZE?Math.min(v,2048):v;};}
    });
    const fallback=await limited.newPage();fallback.on('pageerror',e=>errors.push(e.message));
    await fallback.goto(`http://127.0.0.1:${server.address().port}/index.html?charlab&pale=faceSmile`,{timeout:120000,waitUntil:'domcontentloaded'});
    await fallback.waitForFunction(()=>window.__paleCapture?.applied>2,null,{timeout:120000});
    const phone=await fallback.evaluate(()=>__fix111.ev(`({shapes:BFACE.n,err:BFACE.err,grin:PALE_FACE_CAPTURE.map(PALE_FACE_CAPTURE.sample('faceSmile',2.4),false).grin})`));
    assert.equal(phone.shapes,40);assert.equal(phone.err,null);assert.ok(phone.grin>0);console.log('phone fallback',JSON.stringify(phone));
    await limited.close();
    assert.deepEqual(errors,[]); console.log('PASS measured tracks, loop seams, safety gates, live gait, combat selection, WebGL bones and studio controls');
  } finally {if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
