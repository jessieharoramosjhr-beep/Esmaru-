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
    // Probe the compiled lookup code on the GPU, including the last shape/vertex.
    // Neutral bytes must not move a vertex, even when many expressions are added.
    const lookup=await page.evaluate(()=>{
      const vs=__fix111.ev(`(() => {const p=huProg().p;return gl.getShaderSource(gl.getAttachedShaders(p).find(s=>gl.getShaderParameter(s,gl.SHADER_TYPE)===gl.VERTEX_SHADER));})()`);
      if(!vs.includes('uniform highp sampler2D uXT;')||(/sampler2D uBoneTex/.test(vs)&&!vs.includes('uniform highp sampler2D uBoneTex;')))throw Error('numeric textures use low precision');
      const helper=vs.match(/uniform highp sampler2D uXT;vec3 xmT[^}]+}/)?.[0];
      if(!helper)throw Error('missing compiled face lookup');
      const g=document.createElement('canvas').getContext('webgl'),p=g.createProgram();
      const sources=[`precision highp float;attribute vec3 a;varying vec3 d;${helper}void main(){d=xmT(a.x,a.y);gl_Position=vec4(a.z,0.,0.,1.);gl_PointSize=1.;}`,
        'precision highp float;varying vec3 d;void main(){gl_FragColor=vec4(.5+d*14.,1.);}'];
      [g.VERTEX_SHADER,g.FRAGMENT_SHADER].forEach((type,i)=>{const s=g.createShader(type);g.shaderSource(s,sources[i]);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));g.attachShader(p,s);});
      g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));g.useProgram(p);
      const tex=g.createTexture();g.bindTexture(g.TEXTURE_2D,tex);
      const data=new Uint8Array(128*4096*4).fill(128),probes=[[0,0],[0,127],[0,128],[23,4999],[55,4999]];
      // One known positive/negative quantum; all other samples are exact neutral.
      const [shape,id]=probes[4],o=((shape*40+Math.floor(id/128))*128+id%128)*4;data[o+1]=129;data[o+2]=127;
      g.texImage2D(g.TEXTURE_2D,0,g.RGBA,128,4096,0,g.RGBA,g.UNSIGNED_BYTE,data);
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
      const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(probes.flatMap(([u,id],i)=>[u,id,(i+.5)/probes.length*2-1])),g.STATIC_DRAW);
      const a=g.getAttribLocation(p,'a');g.enableVertexAttribArray(a);g.vertexAttribPointer(a,3,g.FLOAT,false,0,0);g.viewport(0,0,5,1);g.drawArrays(g.POINTS,0,5);
      const pixels=new Uint8Array(20);g.readPixels(0,0,5,1,g.RGBA,g.UNSIGNED_BYTE,pixels);
      for(let i=0;i<5;i++)for(let c=0;c<3;c++){const want=127.5+(i===4?(c===1?1:c===2?-1:0):0)*14/127*255;if(Math.abs(pixels[i*4+c]-want)>1)throw Error('face lookup moved neutral/crossed rows '+Array.from(pixels));}
      const err=g.getError();g.getExtension('WEBGL_lose_context')?.loseContext();if(err)throw Error('lookup GPU error '+err);
      return {neutral:true,rowBoundaries:true,lastShape:true,signedQuantum:true};
    });console.log('GPU numeric lookup',JSON.stringify(lookup));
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
    const limited=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Version/18.0 Mobile/15E148 Safari/604.1',serviceWorkers:'block'});
    await limited.addInitScript(()=>{
      window.__HH_TEST=1;
      for(const type of [window.WebGLRenderingContext,window.WebGL2RenderingContext])if(type){const get=type.prototype.getParameter;type.prototype.getParameter=function(p){const v=get.call(this,p);return p===this.MAX_TEXTURE_SIZE?Math.min(v,2048):p===this.MAX_VERTEX_UNIFORM_VECTORS?128:v;};}
    });
    const fallback=await limited.newPage();fallback.on('pageerror',e=>errors.push(e.message));
    await fallback.goto(`http://127.0.0.1:${server.address().port}/index.html?charlab&pale=faceSmile`,{timeout:120000,waitUntil:'domcontentloaded'});
    await fallback.waitForFunction(()=>window.__paleCapture?.applied>2,null,{timeout:120000});
    const phone=await fallback.evaluate(()=>__fix111.ev(`({shapes:BFACE.n,err:BFACE.err,grin:PALE_FACE_CAPTURE.map(PALE_FACE_CAPTURE.sample('faceSmile',2.4),false).grin,ios:iosGpu131,boneTexture:RIG97.tex,headLOD:HMH.lod,crowdBudget:S.phone1202})`));
    assert.equal(phone.shapes,40);assert.equal(phone.err,null);assert.ok(phone.grin>0);assert.equal(phone.ios,true);assert.equal(phone.boneTexture,true);assert.equal(phone.crowdBudget,true);assert.equal(phone.headLOD,0);console.log('phone fallback',JSON.stringify(phone));
    await fallback.screenshot({path:path.join(shots,'phone-portrait.png')});
    const nearPale=await fallback.evaluate(()=>__fix111.ev(`(() => {
      const res=HU.res;
      try {HU.res=.48;const dn=Object.assign({},CHARLAB.people[0].dn,{uid:99181,cann:1});const mesh=buildHuman(dn,36,'everyday');
        if(HMH.lod!==1||!mesh.mh)throw Error('phone Pale lost facial topology');
        let eyes=0;for(let i=0;i<mesh.n;i++)if(mesh.v[i*16+12]%32===13)eyes++;
        if(eyes<100)throw Error('missing eye geometry');return {headLOD:HMH.lod,eyeVertices:eyes,bodyDetail:HU.res};
      }finally{HU.res=res;}
    })()`));console.log('phone Pale geometry',JSON.stringify(nearPale));
    await limited.close();
    assert.deepEqual(errors,[]); console.log('PASS measured tracks, loop seams, safety gates, live gait, combat selection, WebGL bones and studio controls');
  } finally {if(browser)await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
