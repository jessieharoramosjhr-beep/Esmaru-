// The crawl away from the landing (CRAWL16, 055zzzzz; docs/LANDING-CRAWL.md), played on the virtual Xbox pad.
//   - From the 'crawl16' checkpoint: the tide line, the lamps on the tide cue's cut, "They're here.", A to get down.
//   - She crawls on the left stick, eyes a hand's breadth over the sand, slower than a walk; the crawl's music and her
//     sounds play; a side camera (test only) shows the crawl itself.
//   - The crawl rig (055zzzzz2), over a stretch drawn frame by frame: her hands land on the sand one at a time and each
//     comes into view, her hips and knees lie on the sand, and her body turns with her view. A held reach of each hand
//     is pictured (4b, 4c) and the crawl seen from the side (4d).
//   - The man calls out: she holds still on the pad and the light moves off. Called again, she moves: they have her, the
//     failed scene, A to retry from the sand.
//   - Steering on the right stick she reaches the trees: the safe scene, then the way home, and the walk home (lamp)
//     starts where she reached the trees, not back on the beach.
//   - No page errors.
// Run from the repository root: CHROME=/usr/bin/chromium node tests/landing-crawl.cjs
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve('game'),OUT='qa/landing-crawl';
const server=http.createServer((req,res)=>{
  const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
  fs.readFile(f,(e,b)=>{
    if(e){res.writeHead(404);return res.end()}
    const mime={'.js':'text/javascript','.mp4':'video/mp4','.m4a':'audio/mp4','.mp3':'audio/mpeg','.html':'text/html','.css':'text/css','.json':'application/json'};
    res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('Accept-Ranges','bytes');
    const r=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'');
    if(r){
      let a=r[1]?+r[1]:b.length-(+r[2]),e=r[1]&&r[2]?Math.min(+r[2],b.length-1):b.length-1;
      if(a<0||a>=b.length){res.writeHead(416,{'Content-Range':'bytes */'+b.length});return res.end()}
      res.writeHead(206,{'Content-Range':'bytes '+a+'-'+e+'/'+b.length,'Content-Length':e-a+1});return res.end(b.subarray(a,e+1));
    }
    res.end(b);
  });
});
(async()=>{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  const errors=[];
  try{
    const ctx=await browser.newContext({viewport:{width:1040,height:620},serviceWorkers:'block'});
    await pad.install(ctx);
    // ISLAND_SEED replays an island (the seed is printed at the tide line).
    if(process.env.ISLAND_SEED)await ctx.addInitScript(v=>{window.__seed=v},Number(process.env.ISLAND_SEED));
    await ctx.addInitScript(()=>{
      window.__HH_TEST=1;
      localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:true,music:true,volume:.8}));
      // Draw only when a shot asks (software rendering is slow); the game's own clocks run on.
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__live||window.__paint){window.__paint=false;originalRender()}}')}},10);
    });
    const page=await ctx.newPage();
    page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
    page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log(m.text());errors.push(m.text())}});
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s);
    const J=async s=>JSON.parse(await ev('JSON.stringify('+s+')'));
    // A new island loads the page again (hhResize): until the game is back, a check reads as not yet.
    const until=(js,ms=30000)=>page.waitForFunction(js=>{try{return !!__fix111.ev(js)}catch(_){return false}},js,{timeout:ms,polling:250});
    const shot=async name=>{
      await page.evaluate(()=>window.__paint=true);
      await page.waitForFunction(()=>!window.__paint,null,{timeout:90000});
      fs.mkdirSync(OUT,{recursive:true});
      await page.screenshot({path:OUT+'/'+name+'.png',timeout:120000});
    };
    const T=()=>J('HH.landingCrawl16.trace()');
    const phase=p=>until('HH.landingCrawl16.trace().phase==="'+p+'"',60000);
    const stick=(x,y)=>page.evaluate(([x,y])=>{__padAxis(1,y);__padAxis(2,x)},[x,y]);
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:150000});
    assert.ok(await pad.choose(page,'The Story','#screen'));
    await page.waitForSelector('#secondKnock');
    await pad.press(page,pad.A,95);await page.waitForSelector('#screen [data-own16]');
    // "Crawl to the trees" (055zzzzx's mission): the checkpoint at the tide line.
    const story={bread:false,told:false,knocked:false,noise:0,warning:''};
    await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'crawl16',story})})`);
    assert.ok(await pad.choose(page,'^No','#screen'));
    await until('HH.landingCrawl16.trace().phase==="tide"',150000);
    await page.keyboard.press('Shift');   // the player's first tap after the island loads (unlocks the music pool)
    await until('MUSICPOOL16.size>=12',8000);
    await until('/^[0-9.]+ [0-9.]+$/.test(NIGHT16.debug().levels.tide||"")',15000);   // the tide cue plays, not blocked or paused
    console.log('tide',await T(),await J('NIGHT16.debug()'),'island seed',await J('HH.islandNight.trace().seed'));

    // The lamps, on the tide cue's cut; her line; the choice to get down.
    await until('HH.landingCrawl16.trace().offered',45000);
    let t=await T(),d=await J('NIGHT16.debug()');
    console.log('lamps',t,d);
    assert.ok(t.revealAt>=10&&t.revealAt<=15,'the lamps come on the tide cue: '+t.revealAt);
    assert.equal(d.owner,'crawl16');
    assert.ok(t.loads>=20,'her takes and the landing’s sounds are decoded: '+t.loads+' '+t.err);
    assert.ok(/here/.test(t.said),'“They’re here.” '+t.said);
    await shot('1-lamps');
    await pad.press(page,pad.A,95);
    await phase('drop');
    await page.waitForTimeout(700);
    await shot('2-drop');
    await phase('crawl');
    d=await J('NIGHT16.debug()');
    assert.equal(d.bed,'crawl','the crawl’s music');
    console.log('PASS the lamps, her line, A to get down');

    // The crawl on the stick: low, slow, the sand under her hands.
    const p0=await J('[P.x,P.z]'),played0=(await T()).played;
    // Toward the compass marker on the right stick, as a player does (the trees, round anything in the way).
    const toMarker='(()=>{const m=HH.islandNight.marker;let d=0;if(m){d=c117Yaw(m.x-P.x,m.z-P.z)-P.yaw;d=Math.atan2(Math.sin(d),Math.cos(d))}return d})()';
    for(let i=0;i<14;i++){const d=await J(toMarker);await stick(Math.max(-1,Math.min(1,-d*2)),Math.abs(d)>1.2?-.3:-1);await page.waitForTimeout(250)}
    await shot('3-crawl');
    // Her eyes over what she lies on (P.y: sand, or a rock ledge above the ground mesh).
    const eyeOver=await J('(c=>+(c[1]-P.y).toFixed(2))(HH.islandNight.trace().halt.camera)'),overMesh=await J('(c=>+(c[1]-c117Gy(c[0],c[2])).toFixed(2))(HH.islandNight.trace().halt.camera)');
    await ev('HH.landingCrawl16.state.cam3=true');
    await shot('4-crawl-side');
    await ev('HH.landingCrawl16.state.cam3=false');
    // Her hands in first person. The bones of the body drawn under the camera (the crawling body, pose crawl16) are read
    // on a drawn frame and put through the frame's own view-projection; the palm is 10 cm on from the wrist bone along the
    // forearm (the wrist itself can sit just under the frame).
    await ev(`(()=>{const d0=drawHumanMesh;drawHumanMesh=function(dna,age,ok,eff,x,y,z,yaw){const r=d0.apply(this,arguments);try{const o=arguments[11];if(o&&o.pose117==='crawl16'){const B=HU.bones,g=i=>[B[i*16+12],B[i*16+13],B[i*16+14]];window.__hands16={l:g(19),r:g(21),le:g(4),re:g(6),hip:g(0),chest:g(1),ls:g(3),rs:g(5),lk:g(8),rk:g(10),la:g(22),ra:g(24),yaw,vp:Array.from(mVP)};const S=window.__seen16;if(S){const M=mVP,H=window.__hands16,v=(w,e)=>{const d=Math.hypot(w[0]-e[0],w[1]-e[1],w[2]-e[2])||1,p=[0,1,2].map(i=>w[i]+(w[i]-e[i])/d*.1),W=M[3]*p[0]+M[7]*p[1]+M[11]*p[2]+M[15];if(W<=.08)return 0;const x=(M[0]*p[0]+M[4]*p[1]+M[8]*p[2]+M[12])/W,y=(M[1]*p[0]+M[5]*p[1]+M[9]*p[2]+M[13])/W;return Math.abs(x)<1&&Math.abs(y)<1?1:0};S[0]+=v(H.l,H.le);S[1]+=v(H.r,H.re);S[2]++}}}catch(_){}return r}})()`);
    // The rig eases her tilt and roll in over a few frames, and this machine draws a frame only for a shot: a few frames
    // are drawn in a row first, as a player's screen would.
    const settle=async n=>{const n0=await J('CRAWLRIG16.n'),t0=Date.now();await ev('window.__live=true');
      while((await J('CRAWLRIG16.n'))<n0+n&&Date.now()-t0<60000)await page.waitForTimeout(250);await ev('window.__live=false')};
    // A reach held (.25 the left hand, .75 the right) for a picture of each. Where the sand under that hand lies far
    // below her eyes (a bank falling away on that side) the hand goes down out of the view, as it would; whether each
    // hand comes into view is checked over a stretch of crawling below.
    const reachShot=async(stroke,name)=>{
      await stick(0,0);await ev('HH.landingCrawl16.state.stroke='+stroke);await settle(6);
      await ev('window.__hands16=null');await shot(name);
      const c=await J('window.__hands16');assert.ok(c,'her body drawn under the camera');
      const M=c.vp,ndc=p=>{const W=M[3]*p[0]+M[7]*p[1]+M[11]*p[2]+M[15];return W<=.08?null:[(M[0]*p[0]+M[4]*p[1]+M[8]*p[2]+M[12])/W,(M[1]*p[0]+M[5]*p[1]+M[9]*p[2]+M[13])/W]};
      const w=stroke<.5?c.l:c.r,e=stroke<.5?c.le:c.re,d=Math.hypot(w[0]-e[0],w[1]-e[1],w[2]-e[2])||1;
      const h=ndc([0,1,2].map(i=>w[i]+(w[i]-e[i])/d*.1));
      console.log(name,stroke<.5?'left':'right','palm on screen at',h&&h.map(v=>+v.toFixed(2)),'wrist',ndc(w)?.map(v=>+v.toFixed(2)));
      console.log('  ',JSON.stringify(await J(`(()=>{const c=window.__hands16,cam=HH.islandNight.trace().halt.camera,o=p=>+(p[1]-c117Gy(p[0],p[2])).toFixed(3);
        const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),rel=p=>[+((p[0]-cam[0])*fx+(p[2]-cam[2])*fz).toFixed(3),+((p[0]-cam[0])*Math.cos(P.yaw)-(p[2]-cam[2])*Math.sin(P.yaw)).toFixed(3),+(p[1]-cam[1]).toFixed(3)];
        return {eyeOver:o(cam),wrists:[o(c.l),o(c.r)],shoulders:[o(c.ls),o(c.rs)],hip:o(c.hip),relL:rel(c.l),relR:rel(c.r),relLS:rel(c.ls),relRS:rel(c.rs),rig:CRAWLRIG16.trace()}})()`)));
    };
    await reachShot(.25,'4b-left-hand');
    await reachShot(.75,'4c-right-hand');
    await ev('HH.landingCrawl16.state.stroke=-1');
    // The crawl rig (055zzzzz2): her hands land on the sand and stay while she pulls, one at a time, the knee across from
    // the reaching hand drawn up; the body lies along the ground, her eyes at the camera, and turns with her view. Every
    // frame is drawn for this stretch (the rig steps on drawn frames; this machine draws about one a second).
    const n0=(await J('CRAWLRIG16.trace()')).n,tr0=Date.now();
    await ev('window.__live=true;window.__seen16=[0,0,0]');
    while((await J('CRAWLRIG16.n'))<n0+24&&Date.now()-tr0<150000){
      if((await T()).phase!=='crawl')break;
      const d=await J(toMarker);await stick(Math.max(-1,Math.min(1,-d*2)),Math.abs(d)>1.2?-.3:-1);await page.waitForTimeout(400);
    }
    await ev('window.__live=false');await stick(0,0);
    const seen=await J('(s=>{window.__seen16=null;return s})(window.__seen16)');
    console.log('palms in view while she crawls: left',seen[0],'right',seen[1],'of',seen[2],'frames');
    assert.ok(seen[0]>=1&&seen[1]>=1,'each hand comes into view while she crawls: '+seen);
    // Read on the last frame she was drawn in first person (the side camera below is only a picture).
    const rig=await J('CRAWLRIG16.trace()'),bd=await J('window.__hands16');
    const gy=await J('(b=>[b.l,b.r,b.hip,b.lk,b.rk,b.la,b.ra].map(p=>p[1]-c117Gy(p[0],p[2])))(window.__hands16)');
    await ev('HH.landingCrawl16.state.cam3=true');
    await shot('4d-rig-side');
    await ev('HH.landingCrawl16.state.cam3=false');
    const turn=Math.atan2(-(bd.chest[0]-bd.hip[0]),-(bd.chest[2]-bd.hip[2]))-bd.yaw,off=Math.abs(Math.atan2(Math.sin(turn),Math.cos(turn)));
    console.log('rig',JSON.stringify(rig),'over the sand: wrists',gy[0].toFixed(3),gy[1].toFixed(3),'hip',gy[2].toFixed(3),
      'knees',gy[3].toFixed(3),gy[4].toFixed(3),'ankles',gy[5].toFixed(3),gy[6].toFixed(3),'body off her view',off.toFixed(2));
    assert.ok(rig.init&&!rig.err,'the crawl rig runs: '+rig.err);
    assert.ok(rig.steps[0]>=1&&rig.steps[1]>=1,'both hands step: '+rig.steps);
    assert.ok(Math.abs(rig.steps[0]-rig.steps[1])<=2,'the hands take turns: '+rig.steps);
    assert.ok(rig.plants>=2,'her hands land on the sand: '+rig.plants);
    assert.ok(Math.min(gy[0],gy[1])>-.05&&Math.min(gy[0],gy[1])<.1,'a hand on the sand: '+gy[0].toFixed(3)+' '+gy[1].toFixed(3));
    assert.ok(gy[2]>-.03&&gy[2]<.3,'her hips on the sand: '+gy[2].toFixed(3));
    assert.ok(gy[3]>-.05&&gy[3]<.2&&gy[4]>-.05&&gy[4]<.2,'her knees on the sand: '+gy[3].toFixed(3)+' '+gy[4].toFixed(3));
    assert.ok(off<.15,'her body turns with her view: '+off.toFixed(2));
    console.log('PASS the crawl rig: hands planted in turn, knees and hips on the sand');
    await page.waitForTimeout(1500);
    t=await T();const p1=await J('[P.x,P.z]'),moved=Math.hypot(p1[0]-p0[0],p1[1]-p0[1]);
    console.log('crawl',t,'moved',moved.toFixed(2),'eyes over her floor',eyeOver,'over the ground mesh',overMesh);
    assert.ok(moved>.6,'she crawls on the stick: '+moved.toFixed(2));
    assert.ok(t.vmax<1.6,'a crawl, not a walk: '+t.vmax);
    assert.ok(eyeOver<.7,'her eyes a hand’s breadth over the sand: '+eyeOver);
    assert.ok(t.played>played0+2,'the sand under her strokes, her breath: '+played0+' → '+t.played);
    // B gets her up, and down again (Jessie, 24 Dec: she can also run, swim and climb: tests/landing-ways.cjs).
    await stick(0,0);assert.ok(await J('CB.crouch'),'down');
    await pad.press(page,pad.B,95);await page.waitForTimeout(150);
    assert.ok(!await J('CB.crouch')&&(await T()).way==='feet','B gets her up');
    await pad.press(page,pad.B,95);await page.waitForTimeout(150);
    assert.ok(await J('CB.crouch')&&(await T()).way==='crawl','B again, and she is back on her belly');
    console.log('PASS she crawls low on the stick');

    // The man calls: she holds still on the pad until the light moves off.
    await stick(0,0);await page.waitForTimeout(600);
    await ev('HH.landingCrawl16.state.exposure=.6;HH.landingCrawl16.state.cool=0');
    await phase('held');
    await page.waitForTimeout(900);
    await shot('5-held');
    d=await J('NIGHT16.debug()');
    console.log('held',await T(),d.levels);
    await until('HH.landingCrawl16.trace().phase==="crawl"',9000);
    t=await T();
    assert.equal(t.held,1);assert.ok(t.exposure<=.31,'the light moved off: '+t.exposure);
    console.log('PASS held still when called, and the light moved off');

    // Called again, she moves: they have her. A retries from the sand. She faces inland first: every run is another beach, and on
    // one with the surf at her feet the stick took her into the water beside the boat, where the men in it caught her instead.
    await page.waitForTimeout(400);
    await ev('{const m=HH.islandNight.marker;if(m)P.yaw=c117Yaw(m.x-P.x,m.z-P.z)}');
    await ev('HH.landingCrawl16.state.exposure=.6;HH.landingCrawl16.state.cool=0');
    await phase('held');
    await stick(0,-1);
    await phase('caught');
    await stick(0,0);
    t=await T();
    assert.equal(t.caught,'moved');assert.equal(t.fails,1);
    await page.waitForSelector('#lisunaNight nav button',{timeout:10000});
    for(let i=0;i<6;i++)await shot('6-caught');   // the cut to her face (055zzzzzt) comes on the second drawn frame
    assert.match(await page.locator('#lisunaNight h2').textContent(),/Mission failed/);
    await pad.press(page,pad.A,95);
    await phase('crawl');
    console.log('PASS moving while called is caught; A retries from the sand');

    // To the trees: forward on the left stick, steering on the right stick by the marker; still when called.
    let calls=0,falls=0,waits=0,unsticks=0;
    const deadline=Date.now()+240000;
    while(Date.now()<deadline){
      const s=await J('(()=>{const t=HH.landingCrawl16.trace(),m=HH.islandNight.marker;let d=0;if(m){d=c117Yaw(m.x-P.x,m.z-P.z)-P.yaw;d=Math.atan2(Math.sin(d),Math.cos(d))}return {ph:t.phase,d,p:t.progress,lit:t.inPool*t.inPool*t.facing,x:t.exposure,stuck:HH.islandNight.trace()?.stuck||0}})()');
      // A careful player: still while the lantern is on her and Gil looks her way, or while her heart races; and when
      // the HUD says "Path blocked · Y / E to step around", Y.
      if(s.ph==='crawl'&&s.stuck>2.5){unsticks++;await pad.press(page,pad.Y,95)}
      else if(s.ph==='crawl'&&(s.lit>.03||s.x>.42)){waits++;await stick(0,0)}
      else if(s.ph==='crawl')await stick(Math.max(-1,Math.min(1,-s.d*2)),Math.abs(s.d)>1.2?-.3:-1);
      else if(s.ph==='held'){calls++;await stick(0,0);await until('HH.landingCrawl16.trace().phase!=="held"',9000)}
      else if(s.ph==='caught'){falls++;await stick(0,0);await page.waitForTimeout(600);await pad.press(page,pad.A,95);await phase('crawl')}
      else break;
      await page.waitForTimeout(200);
    }
    await stick(0,0);
    t=await T();
    console.log('trees',t,'calls',calls,'falls',falls,'waits',waits,'Y past a block',unsticks,'P',await J('[P.x,P.y,P.z].map(v=>+v.toFixed(2))'),'path',await J('HH.islandNight.trace().near'));
    if(t.phase!=='safe')await shot('7-stuck');
    assert.ok(falls<=1,'a careful player is not caught over and over: '+falls);
    assert.equal(t.phase,'safe','she reached the trees');
    await shot('7-trees');
    await until('document.querySelector("#lisunaNight h2")?.textContent==="The way home"',20000);
    assert.equal((await T()).phase,'done');
    console.log('PASS she reached the trees');

    // The way home: the walk home starts where she reached the trees.
    await page.waitForTimeout(500);
    await pad.press(page,pad.A,95);
    await until('HH.islandNight.leg?.id==="lamp"',20000);
    const saved=await J('HH.shore18.state().lisuna'),at=saved?.story?.crawl16?.at,p2=await J('[P.x,P.z]');
    console.log('lamp',saved?.leg,saved?.story?.crawl16,'at',p2);
    assert.equal(saved.leg,'lamp');
    assert.ok(at&&Math.hypot(p2[0]-at.x,p2[1]-at.z)<1,'the walk home starts at the trees: '+JSON.stringify(at)+' '+p2);
    await until('NIGHT16.debug().bed==="run"',8000);
    await shot('8-way-home');
    console.log('PASS the walk home starts at the trees, to the run’s music');
    await ctx.close();
    assert.deepEqual(errors,[],'no page errors');
    console.log('PASS no page errors');
  }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
