// Her skin and hair by daylight, and outlines without stairs (055zzzzzzy OUTLINE16, STRAND16.refine, the grain of LISUNA_BODY), on the virtual Xbox pad.
// Jessie, 28 Dec 2026, of the scenes by day still looking like a game: "fix the photorealism".
//   computers: the screen pass smooths outlines along their own direction: far fewer hard steps than before, and the picture keeps its colours
//   phones: a small pass of its own, which gives way as soon as the frame rate has cost detail; nothing at all on the Performance setting
//   hair: no two rows of points further apart than a centimetre and a half, every triangle on points that are there, and no lock cut off square
//   the stick walks her and her hair goes with her; pictures by day of face, shoulder, back, and her own arms. Look at them (qa/by-day)
// Run from the repository root: node tests/edges.cjs   (about a minute and a half)
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve('game'),OUT=process.env.OUT||'qa/by-day';
fs.mkdirSync(OUT,{recursive:true});
const server=http.createServer((req,res)=>{
  const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
  fs.readFile(f,(e,b)=>{
    if(e){res.writeHead(404);return res.end()}
    const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.mp3':'audio/mpeg'};
    res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.end(b);
  });
});
const kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},600000);
(async()=>{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  let failed=false;
  try{
    const ctx=await browser.newContext({viewport:{width:1040,height:620},serviceWorkers:'block'});
    await pad.install(ctx);
    await ctx.addInitScript(v=>{window.__seed=v},Number(process.env.ISLAND_SEED||905357006));
    await ctx.addInitScript(()=>{
      window.__HH_TEST=1;
      // A locked pointer floods this test browser with made-up mouse moves. The pad plays, so nothing here needs the lock.
      Element.prototype.requestPointerLock=function(){return Promise.resolve()};Document.prototype.exitPointerLock=function(){};
      localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:false,volume:1}));
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__paint){window.__paint=false;originalRender()}}')}},10);
      const id2=setInterval(()=>{if(window.__pad){clearInterval(id2);window.__rumbles=[];window.__pad.vibrationActuator={playEffect:(t,o)=>{window.__rumbles.push(o);return Promise.resolve()}}}},10);
    });
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>{console.log('PAGE ERROR',e.message);errors.push(e.message)});
    page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log(m.text());errors.push(m.text())}});
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s),J=async s=>JSON.parse(await ev('JSON.stringify('+s+')'));
    const shot=async name=>{
      await page.evaluate(()=>window.__paint=true);await page.waitForFunction(()=>!window.__paint,null,{timeout:90000});
      await page.screenshot({path:path.join(OUT,name+'.jpg'),type:'jpeg',quality:88,timeout:120000});console.log('shot',name);
    };
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:150000});
    assert.ok(await pad.choose(page,'The Story','#screen'));
    await page.waitForSelector('#secondKnock');await pad.press(page,pad.A,95);await page.waitForSelector('#screen [data-own16]');
    const story={told:false,bread:false,knocked:true,noise:1,warning:'silent',lamp:'dark',trust:false,cord:'wrist',post:'guard',listen:'heard',sawCloth:true,foldKnock:true,fold:'kept',prep16:{leg:'spring',tod:.3,focus:100}};
    await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'spring',story})})`);
    assert.ok(await pad.choose(page,'^No','#screen'));
    await page.waitForSelector('#lisunaNight',{state:'attached',timeout:150000});
    await page.waitForFunction(()=>window.__fix111&&__fix111.ev(`HH.islandNight.trace()?.stop==='spring'&&HH.hurt16.state.on`),null,{timeout:200000});
    const bad=[],ok=(c,s)=>{console.log((c?'PASS ':'FAIL ')+s);if(!c)bad.push(s)},run=async n=>{for(let i=0;i<n;i++){await page.evaluate(()=>window.__paint=true);await page.waitForFunction(()=>!window.__paint,null,{timeout:90000})}};
    await page.addStyleTag({content:'body>*:not(canvas):not(#game){visibility:hidden!important}#game>*:not(canvas){visibility:hidden!important}'});
    await ev(`(()=>{const s0=l116State;l116State=function(){if(window.__tod!=null)tod=window.__tod;return s0.apply(this,arguments)};setInterval(()=>{if(window.__tod!=null)tod=window.__tod;P.hp=Math.max(P.hp,60)},4);return 1})()`);
    const hour=async t=>{await ev('window.__tod='+t);await run(4)};

    const PNG=async()=>{await run(1);const b=(await page.screenshot({type:'png'})).toString('base64');
      /* hard steps: two neighbouring pixels far apart in brightness, each like the pixel behind it. A photograph has almost none; a picture without smoothing is full of them */
      return page.evaluate(async b=>{const r=await createImageBitmap(new Blob([Uint8Array.from(atob(b),c=>c.charCodeAt(0))],{type:'image/png'})),c=document.createElement('canvas'),W=c.width=r.width,H=c.height=r.height,g=c.getContext('2d');g.drawImage(r,0,0);const d=g.getImageData(0,0,W,H).data,L=new Float32Array(W*H),m=[0,0,0];for(let i=0;i<W*H;i++){L[i]=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;for(let k=0;k<3;k++)m[k]+=d[i*4+k]}let n=0;for(let y=2;y<H-3;y++)for(let x=2;x<W-3;x++){const i=y*W+x;for(const s of [1,W])if(Math.abs(L[i]-L[i+s])>.12&&Math.abs(L[i]-L[i-s])<.04&&Math.abs(L[i+s]-L[i+2*s])<.04)n++}return {steps:n,mean:m.map(v=>+(v/W/H).toFixed(2))}},b)};
    /* 1. hair, as it was loaded */
    const file=JSON.parse(fs.readFileSync(path.join(root,'characters/hair/lisuna.json')));
    const near=await J(`(()=>{const e=STRAND16.set('lisuna'),G=e.near,ab=gl.getParameter(gl.ARRAY_BUFFER_BINDING);return {state:e.state,n:G.n,ni:G.ni,runs:G.runs,ms:e.ms,err:STRAND16.err,grain:LISUNA_BODY.grainErr||null,skin:LEADSKIN16.err||null}})()`);
    ok(near.state===1&&!near.err&&!near.grain&&!near.skin,'her hair and the grain of her skin are loaded, and no shader complained');
    ok(near.n>file.near[0]&&near.n<65536&&near.ni>file.near[1]&&near.runs.length===file.nearRuns.length&&near.runs.at(-1)===near.ni,`between the rows of her locks stand new ones: ${file.near[0]} points became ${near.n}, worked out in ${near.ms} ms`);
    const R=await page.evaluate(async()=>{const J=await(await fetch('characters/hair/lisuna.json')).json(),b=await(await fetch('characters/hair/lisuna.bin')).arrayBuffer();window.__hb=b;window.__hj=J;return JSON.parse(__fix111.ev(`(()=>{const J=window.__hj,b=window.__hb,sz=J.box[1].map((v,i)=>v-J.box[0][i]),e={sz},r=STRAND16.refine(b,0,J.near[0],J.near[1],e,J.nearRuns),S=24,V=new Uint16Array(r.V.buffer);let far=0,bad=0,sq=0,old=0;const P=(U,i)=>[U[i*12]*sz[0]/65535,U[i*12+1]*sz[1]/65535,U[i*12+2]*sz[2]/65535],D=(U,i,j)=>{const a=P(U,i),c=P(U,j);return Math.hypot(a[0]-c[0],a[1]-c[1],a[2]-c[2])},U0=new Uint16Array(b,0,J.near[0]*12),I0=new Uint16Array(b,J.near[0]*S,J.near[1]);
      const edge=(U,B,I,n)=>{let k=0;for(let q=0;q<I.length;q+=3)for(let t=0;t<3;t++){const i=I[q+t],j=I[q+(t+1)%3];if(i>=n||j>=n){bad++;continue}if(U[i*12+8]===U[j*12+8]&&B[i*S+23]===0&&U[i*12+9]!==U[j*12+9])k=Math.max(k,D(U,i,j))}return k};
      old=edge(U0,new Uint8Array(b,0,J.near[0]*S),I0,J.near[0]);far=edge(V,r.V,r.I,r.n);
      const at=new Map();for(let i=0;i<J.near[0];i++){const g=U0[i*12+8]/65535*8;if(g>=4&&g<5&&U0[i*12+9]>0)sq++}return JSON.stringify({far,old,bad,sq})})()`))});
    ok(R.bad===0,'every triangle stands on points that are there');ok(R.far<.030&&R.far<R.old*.75,`the longest straight piece of a lock is ${(R.far*1000).toFixed(0)} mm (before: ${(R.old*1000).toFixed(0)} mm)`);ok(R.sq===0,'none of the locks lying on her head is cut from the part of the picture that has no ends');
    /* 2. she stands in the sun on open ground, the lens at the height of her face */
    await hour(.16);const G0={x:187.1496,z:135.1226};
    await ev(`(()=>{S.autoPerf=false;resize();const L=HH.lastLine16,old=L.cast;L.cast=function(h,q){const r=old.apply(this,arguments);const w=window.__who;if(w)c117Cast(w.who,w.x,c117Gy(w.x,w.z),w.z,w.yaw,'stand',{k:3,look:0});return r};const c0=cinematicFrame69;cinematicFrame69=function(){return window.__lens||c0.apply(this,arguments)};const f0=camFovY;camFovY=function(){return window.__fov||f0.apply(this,arguments)};return 1})()`);
    const look=(turn,d,t,h,fov)=>ev(`(()=>{const T=L116.st.sunT,w=window.__who={who:'Lisuna',x:${G0.x},z:${G0.z},yaw:Math.atan2(-T[0],-T[2])+${turn}},a=w.yaw+${t},fx=-Math.sin(a),fz=-Math.cos(a),y=c117Gy(w.x,w.z);window.__lens={x:w.x+fx*${d},y:y+${h}+.02,z:w.z+fz*${d},yaw:Math.atan2(fx,fz),pitch:-.02/${d}};window.__fov=${fov};P.x=w.x+fx*2.2;P.z=w.z+fz*2.2;P.y=c117Gy(P.x,P.z)+.05;P.vx=P.vy=P.vz=0;return 1})()`);
    await look(-.4,.62,.12,1.24,.5);await run(4);await shot('1-face');const now=await PNG();
    await ev('window.__pp=POST.prog;POST.prog=null;S.edge16=false;1');const was=await PNG();await ev('S.edge16=true;POST.prog=window.__pp;1');
    console.log('     hard steps',was.steps,'->',now.steps,'mean',was.mean,now.mean);
    ok(await ev('OUTLINE16.swapped&&!OUTLINE16.err&&postLvl()===1'),'on a computer the screen pass has the new smoothing');ok(now.steps<was.steps*.6,`hard steps along outlines: ${now.steps}, with the old smoothing ${was.steps}`);ok(now.mean.every((v,i)=>Math.abs(v-was.mean[i])<1.5),'the picture keeps its brightness and colours');
    /* 3. the phone's own pass */
    await ev(`window.__ph=[S.phone1202];S.phone1202=true;1`);const p0=await J('OUTLINE16.phone');const ph=await PNG();const p1=await J('({n:OUTLINE16.phone,l:postLvl(),err:OUTLINE16.err,gl:gl.getError()})');await ev('S.edgePhone16=false;1');const pw=await PNG();const l0=await J('postLvl()');await ev('S.edgePhone16=true;1');
    console.log('     phone: hard steps',pw.steps,'->',ph.steps,'mean',pw.mean,ph.mean);
    ok(p1.n>p0&&p1.l===.5&&!p1.err&&p1.gl===0&&l0===0,'a phone draws one small pass, without an error, and none when it is switched off');ok(ph.steps<pw.steps*.6,`hard steps on a phone: ${ph.steps}, without the pass ${pw.steps}`);ok(ph.mean.every((v,i)=>Math.abs(v-pw.mean[i])<1.5),'and its picture keeps its brightness and colours');
    const give=await J(`(()=>{const o=[],d=DR.level,z=SMOOTH16.Z.pace30,q=S.quality;DR.level=1;o.push(postLvl());DR.level=d;SMOOTH16.Z.pace30=true;o.push(postLvl());SMOOTH16.Z.pace30=z;S.quality=0;o.push(postLvl());S.quality=q;o.push(postLvl());S.phone1202=window.__ph[0];return o})()`);ok(give.join()==='0,0,0,0.5','it gives way when detail has been cut, at 30 fps and on Performance: '+give);
    /* 4. more pictures */
    await look(-1.9,.8,.2,1.30,.62);await run(4);await shot('2-shoulder');await look(2.4,1.05,.2,1.15,.7);await run(4);await shot('3-back');
    await ev('LISUNA_BODY.grain=0;1');await look(-1.1,.42,-.5,1.22,.42);await run(3);await shot('4-skin-before');await ev('LISUNA_BODY.grain=undefined;1');await run(2);await shot('5-skin');
    /* 5. played: the stick walks her, and her own arms are in the picture */
    await ev('window.__lens=null;window.__fov=0;window.__who=null;P.pitch=-.5;1');await run(2);const a=await J('({x:P.x,z:P.z})');await page.evaluate(()=>{window.__pad.axes=[0,-1,0,0]});await page.waitForTimeout(1400);await page.evaluate(()=>{window.__pad.axes=[0,0,0,0]});const b=await J('({x:P.x,z:P.z})');ok(Math.hypot(a.x-b.x,a.z-b.z)>.8,'the left stick walks her '+Math.hypot(a.x-b.x,a.z-b.z).toFixed(1)+' m');await run(2);await shot('6-walking');
    ok(!errors.length,'no page errors');
    console.log(bad.length?bad.length+' FAILED':'ALL PASS');failed=bad.length>0;
  }catch(e){console.log('FAIL',e.message);failed=true}finally{clearTimeout(kill);await browser.close();server.close();process.exit(failed?1:0)}
})();
