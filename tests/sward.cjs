// The grass that stands round you (055zzzzzzw HH.sward16), played on the virtual Xbox pad on Lisuna's second day.
// Jessie, 28 Dec 2026, of the scenes by day still looking like a game: "fix the photorealism".
//   every blade stands on the ground that is drawn, also on a slope; none on sand, rock, floors, paths or in the sea
//   the stick walks her across it and the grass comes with her, while blades already standing keep their place
//   how much is drawn, what following her costs, and pictures by day, against the sun, at dusk, at night and off. Look at them (qa/sward)
// Run from the repository root: node tests/sward.cjs   (about a minute and a half)
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve('game'),OUT=process.env.OUT||'qa/sward';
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
    /* open grass with room to walk eight metres straight on, a little of it sloping */
    const g=await J(`(()=>{for(let r=4;r<70;r+=2)for(let i=0;i<32;i++){const a=i*Math.PI/16,x=P.x+Math.sin(a)*r,z=P.z+Math.cos(a)*r;for(let k=0;k<8;k++){const w=k*.785;let ok=1,last=null;for(let d=0;d<=8&&ok;d+=.5){const X=x-Math.sin(w)*d,Z=z-Math.cos(w)*d,y=c117Gy(X,Z),g=groundY(Math.floor(X),Math.floor(Z));if(world[IDX(Math.floor(X),g,Math.floor(Z))]!==GRASS||get(Math.floor(X),g+1,Math.floor(Z))||worn82(X,Z)>40||last!==null&&Math.abs(y-last)>.4||coll(X,y+.05,Z,P.hw,P.h))ok=0;last=y}if(ok){P.x=x;P.z=z;P.y=c117Gy(x,z)+.05;P.vx=P.vy=P.vz=0;P.yaw=w;P.pitch=-.3;return{x,z,w}}}}return null})()`);
    ok(!!g,'open grass to walk '+JSON.stringify(g));await hour(.16);await run(3);
    const look=()=>J(`(()=>{const W=SWARD16,V=W.V,T=HH.rooted16,o={err:W.err,drawn:W.n,live:0,near:0,off:0,worst:0,wrong:0,path:0,ups:W.ups,R:W.R};for(let i=0;i<V.length;i+=12){if(!(V[i+5]>0))continue;o.live++;const x=V[i],z=V[i+2],d=Math.hypot(x-camEx,z-camEz);if(d<3)o.near++;
      const e=(Math.floor(V[i+7]/64)-32)/24,f=(V[i+7]%64-32)/24;for(const[a,b]of[[0,0],[.12,0],[0,.12],[-.12,0]]){const y=T.at(x+a,z+b);if(y!==y)continue;const m=Math.abs(V[i+1]+a*e+b*f-y);if(m>.08)o.off++;o.worst=Math.max(o.worst,m)}
      const X=Math.floor(x),Z=Math.floor(z),g=groundY(X,Z);if(world[IDX(X,g,Z)]!==GRASS||g<SEA+1)o.wrong++;if(worn82(x,z)>110)o.path++}return o})()`);
    const a=await look();ok(!a.err&&a.live>1200&&a.near>200,'it stands round her: '+a.live+' tufts, '+a.near+' within three metres'+(a.err||''));
    ok(a.off<a.live*4*.03,'their feet are on the ground as it is drawn, slopes too: '+(a.off/a.live/4*100).toFixed(1)+'% of the places measured are more than 8 cm off');
    ok(a.wrong===0&&a.path===0,'none on sand, rock or in the sea ('+a.wrong+'), none on a trodden path ('+a.path+')');
    await shot('1-by-day');
    /* she walks across it */
    const key=`(()=>{const W=SWARD16,o={};for(let i=0,s=0;i<W.V.length;i+=12,s+=2)if(W.V[i+5]>0)o[W.key[s]+','+W.key[s+1]]=[W.V[i],W.V[i+1],W.V[i+2]];return o})()`,k0=await J(key),p0=await J('[P.x,P.z]');
    await pad.axis(page,1,-.8);for(let i=0;i<30;i++){await run(1);const p=await J('[P.x,P.z]');if(Math.hypot(p[0]-p0[0],p[1]-p0[1])>5)break}await pad.axis(page,1,0);await run(3);
    const p1=await J('[P.x,P.z]'),k1=await J(key),b=await look();let same=0,moved=0,fresh=0;for(const k in k1){if(!k0[k])fresh++;else if(Math.hypot(k0[k][0]-k1[k][0],k0[k][2]-k1[k][2])<1e-3)same++;else moved++}
    ok(Math.hypot(p1[0]-p0[0],p1[1]-p0[1])>3,'the stick walks her '+Math.hypot(p1[0]-p0[0],p1[1]-p0[1]).toFixed(1)+' m across it');ok(b.near>120&&fresh>100&&moved===0&&same>300,'the grass comes with her: '+fresh+' new tufts, '+same+' where they were, '+moved+' slid');
    /* what it costs: only the part done here, not the drawing, which this machine has no graphics chip for */
    const c=await J(`(()=>{let x=P.x,z=P.z,t=performance.now(),m=0;for(let i=0;i<120;i++){x+=.12;const q=performance.now();HH.sward16.follow(x,z);m=Math.max(m,performance.now()-q)}t=(performance.now()-t)/120;return{t:+t.toFixed(3),m:+m.toFixed(2)}})()`);
    ok(c.t<1.2,'following her at a run takes '+c.t+' ms a frame here, '+c.m+' at most');ok(b.drawn*6<70000,'and '+b.drawn*6+' triangles');await run(2);
    await ev('P.yaw+=Math.PI,P.pitch=-.12');await run(3);await shot('2-the-other-way');await hour(.05);await shot('3-early');await hour(.44);await shot('4-late');await hour(.75);await shot('5-night');await hour(.16);await ev('SWARD16.on=false');await run(2);await shot('6-without-it');await ev('SWARD16.on=true');
    ok(!(await J('SWARD16.err')),'nothing went wrong inside');
    ok(!errors.length,'no page errors '+errors.slice(0,3).join(' | '));console.log(bad.length?bad.length+' FAILED':'ALL PASS');failed=bad.length>0;
  }catch(e){console.log('FAIL',e.message);failed=true}finally{clearTimeout(kill);await browser.close();server.close();process.exit(failed?1:0)}
})();
