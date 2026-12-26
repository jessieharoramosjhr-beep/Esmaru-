// The Keilan village as it stands before any ship (055zzzzz7 homes, 055zzzzz8 the common), played on the virtual Xbox pad on
// Lisuna's second day. The pad walks her across the common where the settlers' barrel, torch, crate and churchyard used to
// stand, up to the spring to drink, and to a house wall that stops her.
// Checks: none of the founding kit is drawn, lit or in the way while she is played, and all of it comes back with the founder;
// the roofs are 5.5 m at the top with no hidden earth above them, also in a save made under the tall roofs; there is
// room to stand in every house; the wall stops her; the spring has water and Y drinks from it. Shots in qa/village-homes: look at them.
// Run from the repository root: ISLAND_SEED=905357006 node tests/village-homes.cjs
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve('game'),OUT='qa/village-homes';fs.mkdirSync(OUT,{recursive:true});
const server=http.createServer((req,res)=>{
  const f=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!f.startsWith(root+path.sep)){res.writeHead(403);return res.end()}
  fs.readFile(f,(e,b)=>{
    if(e){res.writeHead(404);return res.end()}
    const mime={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.mp3':'audio/mpeg'};
    res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.end(b);
  });
});
const kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},900000);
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
      Element.prototype.requestPointerLock=function(){return Promise.resolve()};Document.prototype.exitPointerLock=function(){};
      localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:true,dist:0,quality:1,reduce:false,volume:1}));
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__paint){window.__paint=false;originalRender.apply(this,arguments)}}')}},10);
    });
    const page=await ctx.newPage(),errors=[];
    page.on('pageerror',e=>{console.log('PAGE ERROR',e.message);errors.push(e.message)});
    page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource/.test(m.text())){console.log(m.text());errors.push(m.text())}});
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s),J=async s=>JSON.parse(await ev('JSON.stringify('+s+')'));
    const paint=async()=>{await page.evaluate(()=>window.__paint=true);await page.waitForFunction(()=>!window.__paint,null,{timeout:90000})};
    const shot=async name=>{await paint();await page.screenshot({path:path.join(OUT,name+'.png'),timeout:120000});console.log('shot',name)};
    const ok=(v,what)=>{assert.ok(v,what);console.log('PASS',what)};
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');
    await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:150000});
    assert.ok(await pad.choose(page,'The Story','#screen'));
    await page.waitForSelector('#secondKnock');await pad.press(page,pad.A,95);await page.waitForSelector('#screen [data-own16]');
    // Before her act: the settlers' things are in the world's own lists.
    const kit=`(()=>{const c=spawn.cx,z=spawn.cz,at=(id,x,zz)=>props.find(p=>p.tid===id&&Math.hypot(p.x-x,p.z-zz)<3),b=[at('barrel',c+2,z+1),at('torch',c-1,z+2),at('bonfire',c+3,z+6),props.find(p=>p.tid==='graveyard'),...props.filter(p=>p.tid==='vale_record'||p.tid==='vale_clue')].filter(Boolean);
      return {n:b.length,drawn:b.filter(p=>p.t.parts.length).length,lit:b.filter(p=>p.lightKey&&lights.has(p.lightKey)).length,solid:b.filter(p=>p.t.hc&&psolid[IDX(p.x,p.y,p.z)]).length,crate:get(c-2,spawn.gy+1,z-2)===BID.crate,flag:!!props.find(p=>p.tid==='hall')?.t.parts.some(q=>q[4]>2),stones:(syncCemetery63(),CEM63.markers.length)}})()`;
    const story={told:false,bread:false,knocked:true,noise:1,warning:'silent',lamp:'dark',trust:false,cord:'wrist',post:'guard',listen:'heard',sawCloth:true,foldKnock:true,fold:'kept',prep16:{leg:'spring',tod:.3,focus:100}};
    await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'spring',story})})`);
    assert.ok(await pad.choose(page,'^No','#screen'));
    await page.waitForSelector('#lisunaNight',{state:'attached',timeout:150000});
    await page.waitForFunction(()=>window.__fix111&&__fix111.ev(`HH.islandNight.trace()?.stop==='spring'&&!!COMMON16.hidden`),null,{timeout:200000});
    await paint();
    const her=await J(kit);console.log('her days',JSON.stringify(her));
    ok(her.n>=5,'the founding kit is still in the save ('+her.n+' things)');
    ok(!her.drawn&&!her.lit&&!her.solid&&!her.crate&&!her.flag&&!her.stones,'none of it is drawn, lit or in the way in her days');

    // The roofs, as drawn and as felt.
    const roofs=await J(`VALE63.structures.filter(h=>h.style82&&!h.removed).map(h=>{let over=0,low=99;for(const [x,y,z,b] of h.blocks){if(b!==BID.dirt||y<h.y+4||get(x,y,z)!==b)continue;const r=Math.hypot(x-h.x-MID81,z-h.z-MID81);if(y+1>h.y+domeY82(r)+.75)over++}for(let u=0;u<N81;u++)for(let v=0;v<N81;v++)if(inside82(u,v)&&get(h.x+u,h.y+3,h.z+v)!==BID.beam){/* not the two posts that hold the roof up */const air=y=>!B[get(h.x+u,y,h.z+v)]?.solid;let y=h.y+1,n=0;while(y<h.y+3&&!air(y))y++;while(n<9&&air(y+n))n++;low=Math.min(low,n)}return{over,low,open:h.broken81||0}})`);
    console.log('roofs',JSON.stringify(roofs),'top',await ev('domeY82(0)'));
    ok(await ev('domeY82(0)')===5.5&&roofs.length>=6,'six low earth roofs, 5.5 m at the top');
    ok(roofs.every(r=>r.over===0),'no hidden earth stands above the drawn roofs');
    ok(roofs.every(r=>r.low>=2),'she can stand up in every room (lowest place '+roofs.map(r=>r.low).join(', ')+')');
    ok(await ev('HOME16.n>200&&!HOME16.err&&!COMMON16.err'),'the walls are laid stone by stone ('+await ev('HOME16.n')+' in the last house)');
    // A save made under the tall roof: put its hidden earth back and open it.
    const old=await J(`(()=>{const h=VALE63.structures.find(h=>h.style82&&!h.removed),x=h.x+MID81,z=h.z+MID81;let y=h.y+6;/* on top of the low roof, where the tall one stood */while(get(x,y,z)!==AIR)y++;setBlock(x,y,z,BID.dirt);h.blocks.push([x,y,z,BID.dirt]);HH.run('extLoad:after',{});return [get(x,y,z)===AIR,h.blocks.some(b=>b[0]===x&&b[1]===y&&b[2]===z)]})()`).catch(e=>e.message);
    ok(old[0]===true&&old[1]===false,'the tall roof of an older save comes down to the new one');

    // The pad walks her over the place where the barrel stood, and against a house wall.
    const walk=async(x,z,tx,tz,ms)=>{await ev(`(()=>{P.x=${x};P.z=${z};P.y=c117Gy(${x},${z})+.05;P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(-(${tx}-${x}),-(${tz}-${z}));P.pitch=-.05;P.hp=100;return 1})()`);await page.evaluate(()=>window.__pad.axes[1]=-1);await page.waitForTimeout(ms);await page.evaluate(()=>window.__pad.axes[1]=0);await page.waitForTimeout(150);return J('[P.x,P.y,P.z]')};
    const c=await J('[spawn.cx,spawn.cz]'),bx=c[0]+2.5,bz=c[1]+1.5;
    const a=await walk(bx,bz+2.6,bx,bz,3200);console.log('over the barrel’s place',JSON.stringify(a));
    ok(a[2]<bz-.6,'she walks straight over the place where the barrel stood');
    const h=await J('(()=>{const h=VALE63.structures.find(h=>h.style82&&!h.ruined&&Math.abs(c117Gy(h.x+MID81+.5+6.3,h.z+MID81+.5)-h.y-1)<1.2)||VALE63.structures.find(h=>h.style82);return [h.x+MID81+.5,h.z+MID81+.5]})()');
    const b=await walk(h[0]+6.6,h[1],h[0],h[1],3600),gap=Math.hypot(b[0]-h[0],b[2]-h[1]);console.log('at the wall',JSON.stringify(b),gap.toFixed(2));
    ok(gap>4.2&&gap<6.7,'the house wall stops her at '+gap.toFixed(1)+' m from its middle');

    // The spring: water, and Y to drink.
    const sp=await J(`(()=>{const p=HH.common16.list().find(p=>p.t.n==='Spring');return p&&{x:p.cx,z:p.cz,yaw:p.yaw16}})()`);
    ok(!!sp,'the village well is a spring');
    await ev(`(()=>{const a=${sp.yaw},x=${sp.x}+Math.sin(a)*2.1,z=${sp.z}+Math.cos(a)*2.1;P.x=x;P.z=z;P.y=c117Gy(x,z)+.05;P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(-(${sp.x}-x),-(${sp.z}-z));P.pitch=-.5;const o=HH.openBody16.body(HH.lisunaDays.live().story.prep16);o.water=.3;return 1})()`);
    await page.waitForFunction(()=>/Drink at the spring/.test(document.body.innerText),null,{timeout:60000});
    await shot('spring');ok(await ev('COMMON16.st.spring===1'),'the pool is drawn');
    const w0=await ev('HH.openBody16.body(HH.lisunaDays.live().story.prep16).water');
    await pad.press(page,pad.Y,120);await page.waitForFunction(w=>window.__fix111.ev('HH.openBody16.body(HH.lisunaDays.live().story.prep16).water')<w-.1,w0,{timeout:120000});
    ok(true,'Y drinks from it: thirst '+w0.toFixed(2)+' → '+(await ev('HH.openBody16.body(HH.lisunaDays.live().story.prep16).water')).toFixed(2));

    // Pictures: the common, a wall, a doorway.
    const look=(x,z,tx,tz,p)=>ev(`(()=>{P.x=${x};P.z=${z};P.y=c117Gy(${x},${z})+.05;P.vx=P.vy=P.vz=0;P.yaw=Math.atan2(-(${tx}-${x}),-(${tz}-${z}));P.pitch=${p};return 1})()`);
    if((process.env.ISLAND_SEED||'905357006')==='905357006')for(const [n,...q] of [['common',172,184,177.5,171,.1],['wall',181,171.5,187,168.6,.12],['doorway',163.5,168,162.5,156,.05]]){await look(...q);await paint();await look(...q);await shot(n)}

    // The act ends: everything is where the founder's world has it.
    await ev('HH.common16.back()');const his=await J(kit);console.log('the founder’s days',JSON.stringify(his));
    ok(his.drawn>=4&&his.crate&&his.flag&&his.lit>=2,'the settlers’ things come back when her act ends');
    ok(!errors.length,'no page errors');console.log('ALL PASS');
  }catch(e){failed=true;console.log('FAIL',e.stack||e)}
  clearTimeout(kill);await browser.close().catch(()=>{});server.close();process.exit(failed?1:0);
})();
