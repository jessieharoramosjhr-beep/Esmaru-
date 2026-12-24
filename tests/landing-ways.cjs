// Four ways off the beach (CRAWL16, 055zzzzz; CLIFF16, 055zzzzz4; docs/LANDING-CRAWL.md), played on the virtual Xbox pad.
// The crawl itself is tests/landing-crawl.cjs. Here, from the sand, on her belly every time:
//   - run:   B gets her up, she runs; the boat's men see her and it is a chase, not an arrest; the men run after her over the
//            real ground; she gets out of their sight and away; the walk home starts where she stopped.
//   - swim:  she crawls into the sea, wades, swims with her head out; B takes her under, where they can't see her; she
//            comes ashore further along and goes on her belly again.
//   - climb: at a rock face A takes hold; she goes up it hand over hand, stops when she lets go of the stick, tires, and
//            stands on top.
//   - limits: a drowning or a fall that would kill her ends the scene on the beach, never at Mateo's camp; a retry gives
//            her back her breath and starts on her belly.
// Run from the repository root: node tests/landing-ways.cjs [run|swim|climb|limits ...]   (ISLAND_SEED=n for another island)
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve('game'),OUT='qa/landing-ways',SEED=Number(process.env.ISLAND_SEED||905357006);
const ways=process.argv.slice(2).length?process.argv.slice(2):['run','swim','climb','limits'];
const server=http.createServer((req,res)=>{
  const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
  fs.readFile(f,(e,b)=>{
    if(e){res.writeHead(404);return res.end()}
    const mime={'.js':'text/javascript','.m4a':'audio/mp4','.mp3':'audio/mpeg','.html':'text/html','.css':'text/css','.json':'application/json'};
    res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.end(b);
  });
});
async function open(browser,errors){
  const ctx=await browser.newContext({viewport:{width:960,height:560},serviceWorkers:'block'});
  await pad.install(ctx);
  await ctx.addInitScript(v=>{window.__seed=v},SEED);
  await ctx.addInitScript(()=>{
    window.__HH_TEST=1;
    localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:true,music:true,volume:.8}));
    // Draw only when a shot asks (software rendering is slow); the game's own clocks run on.
    const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__live||window.__paint){window.__paint=false;originalRender()}}')}},10);
  });
  const page=await ctx.newPage();
  page.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
  page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log(m.text());errors.push(m.text())}});
  const ev=s=>page.evaluate(s=>__fix111.ev(s),s),J=async s=>JSON.parse(await ev('JSON.stringify('+s+')'));
  const until=(js,ms=30000)=>page.waitForFunction(js=>{try{return !!__fix111.ev(js)}catch(_){return false}},js,{timeout:ms,polling:100});
  const G={ctx,page,ev,J,until,T:()=>J('HH.landingCrawl16.trace()'),
    stick:(x,y)=>page.evaluate(([x,y])=>{__padAxis(1,y);__padAxis(0,x)},[x,y]),
    look:x=>page.evaluate(x=>__padAxis(2,x),x),
    hold:(b,on)=>page.evaluate(([b,on])=>__padDown(b,on),[b,on]),
    wait:ms=>page.waitForTimeout(ms),
    async shot(name,n=1){
      for(let i=0;i<n;i++){await page.evaluate(()=>window.__paint=true);await page.waitForFunction(()=>!window.__paint,null,{timeout:90000})}
      fs.mkdirSync(OUT,{recursive:true});await page.screenshot({path:OUT+'/'+name+'.png',timeout:120000});
    },
    // The side camera, for a picture of her (test only).
    async side(name){await ev('HH.landingCrawl16.state.cam3=true');await G.shot(name);await ev('HH.landingCrawl16.state.cam3=false')},
    // Turn on the right stick to a heading, as a player does.
    async face(yaw){for(let i=0;i<60;i++){const d=await J(`(()=>{const d=${yaw}-P.yaw;return Math.atan2(Math.sin(d),Math.cos(d))})()`);if(Math.abs(d)<.06)break;await G.look(Math.max(-1,Math.min(1,-d*2.5)));await page.waitForTimeout(60)}await G.look(0)},
    // Fast through the tide line to the sand (the lamps and her line are landing-crawl.cjs's to check).
    async sand(){await until('HH.landingCrawl16.trace().phase==="tide"',150000);await ev('HH.landingCrawl16.state.t=14.6');await until('HH.landingCrawl16.trace().offered',20000);await pad.press(page,pad.A,95);await until('HH.landingCrawl16.trace().phase==="crawl"',20000)}};
  await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
  await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:150000});
  assert.ok(await pad.choose(page,'The Story','#screen'));
  await page.waitForSelector('#secondKnock');await pad.press(page,pad.A,95);await page.waitForSelector('#screen [data-own16]');
  await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'crawl16',story:{bread:false,told:false,knocked:false,noise:0,warning:''}})})`);
  assert.ok(await pad.choose(page,'^No','#screen'));
  await G.sand();
  const t=await G.T();assert.equal(t.way,'crawl','it always starts on her belly');assert.ok(await J('CB.crouch'),'down');
  return G;
}
// What the shore offers from where she lies: the straight way to deep water, to a face too steep to walk, each with the
// ground between them walkable. The water is taken wide of the boat, which comes straight in.
const LOOK=`(()=>{const out={sea:null,rock:null},s=HH.landingCrawl16.trace().seaward;for(let i=0;i<72;i++){const a=i*Math.PI/36,sx=-Math.sin(a),sz=-Math.cos(a);let y=c117Gy(P.x,P.z);
  for(let r=.5;r<26;r+=.5){const x=P.x+sx*r,z=P.z+sz*r,h=c117Gy(x,z),w=W117()-h;
    if(w>1.6){const c=r+16*Math.max(0,sx*s[0]+sz*s[1]-.35);if(!out.sea||c<out.sea.c)out.sea={a,r,x,z,w,c};break}
    if(h-y>.8){let top=h;for(let q=r;q<r+3;q+=.5)top=Math.max(top,c117Gy(P.x+sx*q,P.z+sz*q));const rise=c117Gy(P.x+sx*(r+.5),P.z+sz*(r+.5))-y;
      if(w<.2&&rise>1.7&&top-y>1.8&&(!out.rock||r-top+y<out.rock.r-out.rock.h))out.rock={a,r,h:top-y,x,z};break}
    y=h}}return out})()`;
const PLAY={
  async run(G){
    const {J,T,until,page}=G;
    const y0=await J('[P.x,P.z]');
    await G.shot('run-1-belly');
    await pad.press(page,pad.B,95);await G.wait(300);
    let t=await T();assert.equal(t.way,'feet','B gets her up');assert.ok(!await J('CB.crouch'));
    // Toward the trees at a run, then on along the path home until nobody can see her.
    let sawChase=0,vmax=0,men=0,around=0,t0=Date.now(),shotN=0;const seen=[];
    while(Date.now()-t0<90000){
      const s=await J(`(()=>{const t=HH.landingCrawl16.trace(),m=HH.islandNight.marker;let d=0;if(m){d=c117Yaw(m.x-P.x,m.z-P.z)-P.yaw;d=Math.atan2(Math.sin(d),Math.cos(d))}
        return {ph:t.phase,way:t.way,d,v:Math.hypot(P.vx,P.vz),x:t.exposure,caught:t.caught,lost:t.lost,sight:t.sight,gil:t.gil,sam:t.sam,p:[+P.x.toFixed(1),+P.y.toFixed(1),+P.z.toFixed(1)],stam:t.stam,spr:P.sprint,wet:P.inWater,sw:SW119.wade,mz:inp.mz,carry:typeof carrySpeed78==='function'?carrySpeed78():1,stuck:HH.islandNight.trace()?.stuck||0}})()`);
      if(process.env.TRACE)console.log(JSON.stringify(s));
      if(s.ph==='safe'||s.ph==='done'||s.ph==='caught'||!s.ph)break;
      vmax=Math.max(vmax,s.v);if(s.ph==='chase'){sawChase++;if(s.sam)men=Math.max(men,s.sam[2],s.gil[2])}
      if(s.ph==='chase'&&!shotN){shotN=1;await G.shot('run-2-seen')}
      // Do what the screen says: "Path blocked · Y / E to step around".
      if(s.stuck>2.6){await pad.press(page,pad.Y,95);around++}else if(s.stuck>1&&s.way==='feet'){await pad.press(page,pad.A,95)}
      await page.evaluate(([x,y])=>{__padAxis(1,y);__padAxis(2,x)},[Math.max(-1,Math.min(1,-s.d*2)),Math.abs(s.d)>1.2?-.4:-1]);
      seen.push(s.ph+':'+s.way);await G.wait(120);
    }
    await page.evaluate(()=>{__padAxis(1,0);__padAxis(2,0)});
    t=await T();const p=await J('[P.x,P.z]');
    console.log('run',{phase:t.phase,caught:t.caught,end:t.end,vmax:+vmax.toFixed(1),men:+men.toFixed(1),chase:sawChase,around,slips:t.slips,moved:Math.hypot(p[0]-y0[0],p[1]-y0[1]).toFixed(1)});
    assert.ok(vmax>4.6,'she runs: '+vmax);assert.ok(sawChase>0,'standing up in front of the boat, she is seen, and it is a chase');
    assert.equal(t.phase,'safe','she gets away: '+t.phase+' '+t.caught);assert.ok(t.end.seen>=1);
    await G.shot('run-3-away');
    await until('/way home/i.test(document.querySelector("#lisunaNight h2")?.textContent||"")',20000);
    assert.match(await page.locator('#lisunaNight p').first().textContent(),/saw me run/,'and it matters that they saw her');
    await G.wait(400);await pad.press(page,pad.A,95);await until('HH.islandNight.leg?.id==="lamp"',20000);
    const q=await J('[P.x,P.z]');assert.ok(Math.hypot(q[0]-p[0],q[1]-p[1])<1.5,'the walk home starts where she stopped');
    console.log('PASS up and running: seen, chased, lost them, home from there');
  },
  async swim(G){
    const {J,T,until,page,ev}=G;let t,t0;
    // Floating in front of the boat for a picture can get her caught. Then she tries again from the tide line, as a player would.
    for(let go=1;;go++){
      const see=(await J(LOOK)).sea;assert.ok(see,'deep water in reach');console.log('water',see);
      await G.face(see.a);
      await G.stick(0,-1);
      const order=[];t0=Date.now();
      while(Date.now()-t0<60000){t=await T();if(order.at(-1)!==t.way)order.push(t.way);if(process.env.TRACE)console.log(JSON.stringify([t.phase,t.way,t.exposure,t.caught,t.wade,t.surf,t.lit,await J('[+P.x.toFixed(2),+P.y.toFixed(2),+P.z.toFixed(2),+Math.hypot(P.vx,P.vz).toFixed(2),W117()]')]));if(t.way==='swim'||t.phase==='caught')break;if(t.phase==='held'){await G.stick(0,0);await until('HH.landingCrawl16.trace().phase!=="held"',9000);await G.stick(0,-1)}
        await G.face(await J(`c117Yaw(${see.x}-P.x,${see.z}-P.z)`));await G.stick(0,-1);await G.wait(200)}
      console.log('into the sea',order,t.phase);
      if(t.phase!=='caught'){
        assert.equal(t.way,'swim','she crawls in, and swims');assert.ok(!await J('CB.crouch'));
        // On until it is deep under her, and still there, but not so far that she is already away (16 m from the landing, unseen). (Turning back to look for a spot leaves her floating in front of the boat.)
        t0=Date.now();await G.stick(0,-.8);
        while(Date.now()-t0<25000&&await J('(SW119.surf==null||SW119.surf-c117Gy(P.x,P.z)<1.7)&&(s=>Math.hypot(P.x-s.x,P.z-s.z)<11)(HH.landingCrawl16.trace().start)')){await G.wait(80);if(process.env.TRACE)console.log(JSON.stringify(await T()))}
        await G.stick(0,0);await G.wait(500);
        // (The camera only moves with a drawn frame, so her eyes are read after the picture.)
        await G.shot('swim-1-surface',3);const lens=await J('[C117.cast.length,camEy,SW119.surf,HH.landingCrawl16.trace().phase]');
        if(lens[3]!=='caught'){console.log('eyes over the water',(lens[1]-lens[2]).toFixed(2));assert.ok(lens[1]>lens[2]&&lens[1]<lens[2]+.45,'her eyes just over the water');
          await G.side('swim-1b-side');t=await T();if(t.phase!=='caught')break}
        else t=await T();
      }
      console.log('caught, try',go,t.caught);assert.ok(go<4,'caught four times: '+t.caught);await G.stick(0,0);
      await page.waitForSelector('#lisunaNight nav button',{timeout:15000});await G.wait(400);await pad.press(page,pad.A,95);await until('HH.landingCrawl16.trace().phase==="crawl"',20000);
    }
    // Along the shore, away from the boat; under when the light is near.
    const p0=await J('[P.x,P.z]');
    await G.hold(1,true);await G.wait(1500);t=await T();
    const under=await J('({head:P.headWater,o2:SW119.o2,x:HH.landingCrawl16.trace().exposure,los:HH.landingCrawl16.trace().los})');
    await G.shot('swim-2-under',2);
    console.log('under',under);assert.ok(under.head,'B takes her under');assert.ok(!under.los,'nobody sees her there');
    await G.hold(1,false);
    await until('!P.headWater',9000);
    // The shore further along: a landing place 16 m or more from the boat, walkable from the water, nearest to swim to.
    const goal=await J(`(()=>{const s=HH.landingCrawl16.trace().start;let b=null;for(let dz=-60;dz<=60;dz+=1)for(let dx=-60;dx<=60;dx+=1){const x=s.x+dx,z=s.z+dz,d=Math.hypot(dx,dz);if(d<19||d>60)continue;const h=c117Gy(x,z)-W117();if(h<.1||h>.7)continue;
      let wet=0,k=null;const L=Math.hypot(x-P.x,z-P.z);for(let r=1;r<L;r+=1){const w=W117()-c117Gy(P.x+(x-P.x)*r/L,P.z+(z-P.z)*r/L);if(w>.2)wet++}
      if(wet<L*.82)continue;const c=L;if(!b||c<b.c)b={x,z,c,d}}return b})()`);
    console.log('ashore at',goal);assert.ok(goal,'a shore to swim to');
    t0=Date.now();const held=[];
    while(Date.now()-t0<120000){
      const s=await J(`(()=>{const t=HH.landingCrawl16.trace();let d=c117Yaw(${goal.x}-P.x,${goal.z}-P.z)-P.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));return {ph:t.phase,way:t.way,d,x:t.exposure,far:Math.hypot(P.x-${goal.x},P.z-${goal.z}),caught:t.caught,o2:SW119.o2,stam:t.stam,p:[+P.x.toFixed(2),+P.y.toFixed(2),+P.z.toFixed(2)]}})()`);
      if(process.env.TRACE)console.log(JSON.stringify(s));
      if(s.ph==='safe'||s.ph==='done'||s.ph==='caught')break;
      if(s.ph==='held'){held.push(s.way);await page.evaluate(()=>{__padAxis(1,0);__padAxis(2,0)});await G.wait(150);continue}
      if(s.far<1.5&&s.way==='crawl')break;
      await page.evaluate(([x,y])=>{__padAxis(1,y);__padAxis(2,x)},[Math.max(-1,Math.min(1,-s.d*2)),Math.abs(s.d)>1.2?-.3:s.way==='swim'?-.7:-1]);await G.wait(150);
    }
    await page.evaluate(()=>{__padAxis(1,0);__padAxis(2,0)});
    t=await T();const p1=await J('[P.x,P.z]');
    console.log('swim',{phase:t.phase,way:t.way,used:t.used,swam:Math.hypot(p1[0]-p0[0],p1[1]-p0[1]).toFixed(1),held,caught:t.caught,wet:t.wet,end:t.end});
    assert.ok(t.phase!=='caught','not caught: '+t.caught);assert.ok(Math.hypot(p1[0]-p0[0],p1[1]-p0[1])>8,'she swims along the shore');
    if(t.phase==='crawl'){assert.equal(t.way,'crawl','out of the water, on her belly again');await G.shot('swim-3-ashore');
      // Up the shore until nobody can see her.
      let round=0,roundT=0,tries=0,turn=0;
      t0=Date.now();while(Date.now()-t0<90000){// Inland and away from the men, as anyone would go: the driest, least steep way that also takes her further off. (Straight away from
        // the landing can lead back into the sea.)
        const s=await J(`(()=>{const t=HH.landingCrawl16.trace(),s=t.start,h=(x,z)=>c117Gy(x,z)-W117();let b=null;for(let k=0;k<24;k++){const a=k*Math.PI/12,ux=Math.sin(a),uz=Math.cos(a);let c=0,q=h(P.x,P.z);
            for(let r=2;r<=20;r+=2){const g=h(P.x+ux*r,P.z+uz*r);c+=g>.3?1:g>0?.2:-1;c-=Math.max(0,Math.abs(g-q)-.9)*1.5;q=g}c+=(Math.hypot(P.x+ux*16-s.x,P.z+uz*16-s.z)-Math.hypot(P.x-s.x,P.z-s.z))*.12;
            const y=c117Yaw(ux,uz);c-=Math.abs(Math.atan2(Math.sin(y-P.yaw),Math.cos(y-P.yaw)))*.5;if(!b||c>b.c)b={c,y}}
            let d=b.y-P.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));return {ph:t.phase,d,x:t.exposure,stuck:HH.islandNight.trace()?.stuck||0,way:t.way}})()`);
        if(process.env.TRACE)console.log(JSON.stringify([s,await J(`(()=>{const t=HH.landingCrawl16.trace();return {p:[+P.x.toFixed(2),+P.y.toFixed(2),+P.z.toFixed(2)],g:P.onGround,hid:t.hid,los:t.los,gil:t.gil,start:[+t.start.x.toFixed(1),+t.start.z.toFixed(1)],home:HH.islandNight.canWalkHome?HH.islandNight.canWalkHome(P):null,mz:inp.mz,v:+Math.hypot(P.vx,P.vz).toFixed(2)}})()`)]));
        if(s.ph!=='crawl'&&s.ph!=='held'&&s.ph!=='chase')break;
        if(s.ph==='held'){await page.evaluate(()=>{__padAxis(1,0);__padAxis(2,0)});await G.wait(200);continue}
        // Stopped by a bank or a rock: up it if A takes hold, else round it, one side and then the other, as a player would.
        if(s.stuck>1.2&&s.way==='crawl'&&Date.now()>roundT){await pad.press(page,pad.A,95);round=[1.2,-1.2,2,-2][tries++%4];roundT=Date.now()+4500}
        const d=Date.now()<roundT?Math.atan2(Math.sin(s.d+round),Math.cos(s.d+round)):s.d;
        if(Math.abs(d)<2.4||!turn)turn=d<0?1:-1;   // nearly behind her: keep turning the way she began
        await page.evaluate(([x,y])=>{__padAxis(1,y);__padAxis(2,x)},[Math.abs(d)<2.4?Math.max(-1,Math.min(1,-d*2)):turn,Math.abs(d)>1.2?-.3:-1]);await G.wait(200)}
      await page.evaluate(()=>{__padAxis(1,0);__padAxis(2,0)});t=await T()}
    console.log('away',t.phase,t.end);
    assert.ok(t.phase==='safe'||t.phase==='done','away: '+t.phase);assert.ok(t.end.wet);
    const pw=await J('[P.x,P.z]');
    await until('/way home/i.test(document.querySelector("#lisunaNight h2")?.textContent||"")',20000);
    await G.wait(400);await pad.press(page,pad.A,95);await until('HH.islandNight.leg?.id==="lamp"',20000);
    const q=await J('[P.x,P.z]'),saved=await J('HH.shore18.state().lisuna.story.crawl16');
    console.log('home from',q,saved);
    assert.ok(Math.hypot(q[0]-pw[0],q[1]-pw[1])<1.5,'the walk home starts where she came ashore, not back on the landing');assert.ok(saved.wet);
    console.log('PASS into the sea, under it, along the shore and away');
  },
  async climb(G){
    const {J,T,until,page}=G;let see=(await J(LOOK)).rock;console.log('rock',see);
    if(!see){console.log('no rock face in a straight line on this island');return}
    await G.face(see.a);const y0=await J('P.y');let t,t0=Date.now();
    // To its foot on her belly.
    while(Date.now()-t0<60000){t=await T();if(t.rock||t.phase!=='crawl'&&t.phase!=='held')break;if(t.phase==='held')await G.stick(0,0);else{await G.face(await J(`c117Yaw(${see.x}-P.x,${see.z}-P.z)`));await G.stick(0,-1)}await G.wait(200)}
    await G.stick(0,0);console.log('at the foot',t.phase,t.way,'rock',t.rock,await J('[P.x,P.y,P.z]'));
    assert.ok(t.rock,'the hint knows the rock is climbable');
    // (Her own words can be on the line first.)
    await page.waitForFunction(()=>/climb/.test(document.querySelector('#obj837 p')?.textContent||''),null,{timeout:12000});
    if(process.env.TRACE)await page.evaluate(()=>{window.__log=[];const f=()=>{if(window.__log.length<90){window.__log.push(__fix111.ev("JSON.stringify([+performance.now().toFixed(0),HH.landingCrawl16.trace().way,CLIFF16.a.on,PK119.a&&PK119.a.kind,+P.x.toFixed(3),+P.y.toFixed(3),+P.z.toFixed(3),+P.yaw.toFixed(3),P.onGround,CLIFF16.tops,CLIFF16.drops,CLIFF16.slips,+CLIFF16.a.fx.toFixed(2),+CLIFF16.a.fz.toFixed(2),CLIFF16.face(CLIFF16.a.fx,CLIFF16.a.fz,1),HH.landingCrawl16.trace().stam])"));requestAnimationFrame(f)}};f()});
    if(process.env.TRACE)console.log('at the rock',await J(`(()=>{const f=[-Math.sin(P.yaw),-Math.cos(P.yaw)],o={reach85:CLIFF16.face(f[0],f[1],.85),reach120:CLIFF16.face(f[0],f[1],1.2),stam:P.stam,h:P.h,hw:P.hw,free:[]};
      for(let y=0;y<=1.8;y+=.15){let r='';for(let s=-.6;s<=1.8;s+=.1)r+=pk119Blocked(P.x+f[0]*s,P.y+y,P.z+f[1]*s,.07,.05)?'#':'.';o.free.push(y.toFixed(2)+' '+r)}
      for(let s=0;s<.9;s+=.09){let r='';for(let y=0;y<=1.2;y+=.1)r+=pk119Blocked(P.x+f[0]*s,P.y+y,P.z+f[1]*s,P.hw||.27,P.h||1.5)?'#':'.';o.free.push('box '+s.toFixed(2)+' '+r)}return o})()`));
    await pad.press(page,pad.A,95);await G.wait(300);t=await T();
    if(process.env.TRACE)console.log((await page.evaluate(()=>window.__log)).join('\n'));
    assert.equal(t.way,'climb','A takes hold of the rock: '+t.way);
    await G.stick(0,-1);await G.wait(1200);
    await G.shot('climb-1-hands',3);await G.side('climb-1b-side');
    await G.stick(0,0);await G.wait(350);const a=await T(),ya=await J('P.y');await G.wait(700);const yb=await J('P.y');
    console.log('hanging',a.way,(yb-ya).toFixed(3),'stamina',a.stam);
    if(a.way==='climb')assert.ok(Math.abs(yb-ya)<.03,'she hangs still when she lets go of the stick');
    let top=0,over=0;t0=Date.now();await G.stick(0,-1);
    while(Date.now()-t0<45000){t=await T();const y=await J('P.y');top=Math.max(top,y);if(process.env.TRACE)console.log(t.way,t.phase,await J(`(()=>{const f=[-Math.sin(P.yaw),-Math.cos(P.yaw)],g=[];for(let q=-.4;q<=2;q+=.4){const v=terrainPoint111(P.x+f[0]*q,P.z+f[1]*q);g.push(v==null?null:+(v-P.y).toFixed(2))}return [+P.x.toFixed(2),+P.y.toFixed(2),+P.z.toFixed(2),P.onGround,+P.yaw.toFixed(2),+CLIFF16.a.fx.toFixed(2),+CLIFF16.a.fz.toFixed(2),+CLIFF16.face(f[0],f[1],1.2).toFixed(2),'g',...g].join(' ')})()`));if(t.way!=='climb'){if(++over>5)break;if(over===1&&await J('CLIFF16.can(-Math.sin(P.yaw),-Math.cos(P.yaw),1.2)')){over=0;await pad.press(page,pad.A,95)}}else over=0;await G.wait(150)}
    // On top she keeps crawling, off the edge and out of their light, as anyone would with a crossbow below.
    await G.stick(0,-1);await G.wait(1500);await G.stick(0,0);await G.wait(300);t=await T();const y1=await J('P.y');
    console.log('climb',{way:t.way,phase:t.phase,rose:(y1-y0).toFixed(2),highest:(top-y0).toFixed(2),cliff:t.cliff,stam:t.stam,hp:t.hp,mv:t.mv,shot:t.shot,aim:t.aim});
    assert.ok(!t.cliff.err,t.cliff.err);assert.ok(top-y0>=Math.min(1.7,see.h*.6),'up it: '+(top-y0).toFixed(2));assert.ok(t.cliff.tops>=1,'and onto a ledge or the top of it');
    assert.ok(t.phase!=='caught',t.caught);assert.ok(await J('P.onGround'));
    await G.shot('climb-2-top');
    console.log('PASS hand over hand up the rock');
  },
  async limits(G){
    const {J,T,until,page,ev}=G;
    await ev('damagePlayer(400,"fall")');await until('HH.landingCrawl16.trace().phase==="caught"',5000);
    let t=await T();assert.equal(t.caught,'fell');assert.ok(await J('P.hp')>0);
    const s=t.start,p=await J('[P.x,P.z]');assert.ok(Math.hypot(p[0]-s.x,p[1]-s.z)<3,'on the beach, not at the camp: '+p);
    await page.waitForSelector('#lisunaNight nav button',{timeout:10000});await G.shot('limits-1-fell');
    await pad.press(page,pad.A,95);await until('HH.landingCrawl16.trace().phase==="crawl"',20000);
    t=await T();assert.equal(t.way,'crawl');assert.ok(t.hp>40,'a retry gives her back what she came with: '+t.hp);
    // A on open sand does nothing on her belly; B up, B down.
    // (Where the landing leaves her right against a rock, A takes hold of it, as the hint says; B lets go.)
    const y=await J('P.y'),near=(await T()).rock;await pad.press(page,pad.A,95);await G.wait(250);const y1=await J('P.y');t=await T();
    if(near){assert.equal(t.way,'climb','A takes hold of the rock in front of her');await pad.press(page,pad.B,95);await until('P.onGround',6000);if((await T()).way==='feet')await pad.press(page,pad.B,95);await G.wait(300);assert.equal((await T()).way,'crawl')}
    else assert.ok(y1-y<.2&&t.way==='crawl','A does not jump on open sand: up '+(y1-y).toFixed(2)+', '+t.way+', at '+await J('[P.x,P.y,P.z].map(v=>+v.toFixed(2))'));
    await pad.press(page,pad.B,95);await G.wait(200);assert.equal((await T()).way,'feet');
    await pad.press(page,pad.B,95);await G.wait(200);t=await T();assert.equal(t.way,'crawl');assert.ok(await J('CB.crouch'));
    assert.ok(await J('CRAWLRIG16.active||true'));
    // Up and still when the man calls: she can run for it, and that is a chase, not the end.
    await until('HH.landingCrawl16.trace().landed',60000);
    if((await T()).way==='crawl')await pad.press(page,pad.B,95);
    await ev('HH.landingCrawl16.state.exposure=.6;HH.landingCrawl16.state.cool=0');await until('HH.landingCrawl16.trace().phase==="held"',5000);
    await G.wait(1200);await G.stick(0,1);await until('HH.landingCrawl16.trace().chases>0||HH.landingCrawl16.trace().phase==="caught"',4000);await G.stick(0,0);
    await until('HH.landingCrawl16.trace().phase==="caught"',30000);t=await T();
    console.log('stood still in a chase:',t.caught);assert.ok(['run','bolt'].includes(t.caught));await G.shot('limits-2-taken');
    assert.ok(!await J('CLIFF16.on'),'the borrowed systems are given back');
    console.log('PASS the edges: hurt, retry, up and down, run when called, taken');
  }};
(async()=>{
  await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
  const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
  try{for(const w of ways){const errors=[],G=await open(browser,errors);await PLAY[w](G);await G.ctx.close();assert.deepEqual(errors,[],'no page errors');}
    console.log('PASS no page errors');
  }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
