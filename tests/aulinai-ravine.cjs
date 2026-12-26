// "Follow Aulinai" from the Story list to the ravine, on the virtual Xbox pad: what she looks like in her own scenes, and what she says.
// Jessie, 25 Dec 2026: "I like the you cut it line add it to the script, and yes to her wearing the braid"; "Have her wear the Same outfit as [Lisuna]".
// Checks, in the game as it is played: her own model and dress are there before the camera is close on her; nothing of her old clothes is drawn with it;
// Lisuna's cord and the braid are on her wrists; she is reached on the stick, tries to speak, and says "You cut it."
// Pictures: qa/aulinai-look/scene-*.png. The whole evening before it is in tests/lisuna-night.cjs, her pace in tests/aulinai-lead.cjs.
// Run from the repository root: node tests/aulinai-ravine.cjs
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs');
const root=path.resolve(process.env.GAME||path.join(__dirname,'../game')),OUT=path.join(__dirname,'../qa/aulinai-look'),TYPE={'.js':'text/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.png':'image/png','.jpg':'image/jpeg'};
const server=http.createServer((q,r)=>{const f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(root+path.sep)){r.writeHead(403);return r.end()}
  fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':TYPE[path.extname(f)]||'application/octet-stream'});r.end(b)})});
const kill=setTimeout(()=>{console.log('TIMEOUT');process.exit(2)},Number(process.env.MAX_MS||600000)),ok=(v,what)=>{assert.ok(v,what);console.log('PASS',what)};
(async()=>{await new Promise(k=>server.listen(0,'127.0.0.1',k));let bad=false;
  const browser=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{channel:'chromium'}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  let where=null;try{const ctx=await browser.newContext({viewport:{width:1040,height:620},serviceWorkers:'block'}),errors=[];await pad.install(ctx);
    await ctx.addInitScript(seed=>{window.__HH_TEST=1;localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,dist:0,quality:1,reduce:true,music:false,volume:0}));
      /* drawn only when a picture is asked for: drawing in software is slow, and the game's own clocks run on */
      const id=setInterval(()=>{if(window.__fix111){clearInterval(id);__fix111.ev('const originalRender=render;render=function(){if(window.__paint){window.__paint--;originalRender()}}')}},10)});
    const page=await ctx.newPage();where=page;page.on('pageerror',e=>{console.log('PAGE ERROR',e.message);errors.push(e.message)});
    const ev=s=>page.evaluate(s=>__fix111.ev(s),s),J=async s=>JSON.parse(await ev('JSON.stringify('+s+')')),until=(js,ms=30000)=>page.waitForFunction(js=>!!__fix111.ev(js),js,{timeout:ms,polling:200});
    const paint=async(n=1)=>{await page.evaluate(n=>{window.__paint=n},n);await page.waitForFunction(()=>!window.__paint,null,{timeout:240000})},shot=async(name,n)=>{await paint(n);fs.mkdirSync(OUT,{recursive:true});await page.screenshot({path:OUT+'/'+name+'.png'});console.log('shot',name)};
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html');await page.waitForFunction(()=>!document.querySelector('#boot110')&&document.querySelector('#newCampaign70')?.innerText.includes('The Story'),null,{timeout:150000});
    assert.ok(await pad.choose(page,'The Story','#screen'));await page.waitForSelector('#secondKnock');await pad.press(page,pad.A,95);await page.waitForSelector('#screen [data-own16]');
    const story={bread:false,told:false,knocked:false,noise:0,warning:''};await ev(`HH.firstNight.stage(${JSON.stringify({pending:true,leg:'supperReply16',story})})`);assert.ok(await pad.choose(page,'^No','#screen'));await page.waitForSelector('#lisunaNight nav button',{timeout:150000});
    /* a new island loads the page again, so what listens to the drawing goes in only now */
    await ev(`(()=>{window.__drew=[];const o=drawHumanMesh;drawHumanMesh=function(dn,age,a,b,x,y,z,yaw,anim,mvf,t,op,L){const r=o.apply(this,arguments);if(dn&&(dn.storyWear16==='Aulinai')){const s=ISW117.st.get(op&&op.pose117?Number(dn.uid)+':act':Number(dn.uid));window.__drew.push({pose:op&&op.pose117||'',pale:!!(op&&op.pale),hide:gl.getUniform(HU.prog.p,HU.prog.u.uGarb16),sewn:PEOPLE16.last==='aulinai'&&!!PEOPLE16.sewn('aulinai'),wrists:!!GARB16.body(dn),old:s&&s.g16?s.g16.map(p=>p.kind):s&&s.pieces?s.pieces.map(p=>p.kind):[],d:Math.hypot(x-camEx,z-camEz)})}return r};return 0})()`);
    await ev(`(()=>{window.__rags=[];const o=isw117State;isw117State=function(dn){const st=o.apply(this,arguments);if(dn&&dn.storyWear16==='Aulinai'&&PEOPLE16.last==='aulinai'&&PEOPLE16.sewn('aulinai'))window.__rags.push(...st.pieces.map(p=>p.kind));return st};return 0})()`);
    const look=async(name,what)=>{for(let i=0;i<30;i++){await page.evaluate(()=>{window.__drew=[]});await paint(1);/* the cord and the braid are made a few milliseconds a frame, and few frames are drawn here */await ev('GARB16.finish();0');const q=(await page.evaluate(()=>window.__drew)).pop();if(q&&q.sewn&&q.wrists||i===29){await ev('window.__rags.length=0;ISW117.st.clear();0');await shot(name,2);const rags=await page.evaluate(()=>window.__rags),e=(await page.evaluate(()=>window.__drew)).pop()||q;console.log('  '+name,JSON.stringify(e));
      ok(e&&e.sewn,what+': she has her own body and dress');ok(e.hide===2&&!e.old.some(k=>/skirt|over|tie/.test(k)),what+': nothing of the old clothes is drawn');ok(!rags.some(k=>/skirt|over|tie/.test(k)),what+': nor in the first picture after they are made anew');ok(e.wrists,what+': the cord and the braid are on her wrists');return}await page.waitForTimeout(150)}};
    // after the table: the answers, then she is there at the edge of the light
    const seen=()=>ev('+(HH.islandNight?.trace?.()?.reveal||0)');for(let i=0;i<60&&!(await seen());i++){if(await page.locator('#lisunaNight nav button').first().isVisible().catch(()=>false))await pad.press(page,pad.A,95);await page.waitForTimeout(500)}
    /* who stands where is worked out as a picture is drawn, so she is looked for in pictures only */
    await until('+(HH.islandNight.trace().reveal||0)>=3.3||!!HH.islandNight.marker',60000);await look('scene-edge-of-the-light','at the edge of the light');await until('!!HH.islandNight.marker',90000);ok(true,'the evening opens on the woods');
    // after her on the stick, a few steps along her path at a time, as a player follows the compass
    const lead=()=>J('HH.islandNight.trace().lead'),aim=()=>ev('(()=>{const n=HH.islandNight.trace().near,q=n[n.length-1];if(q)P.yaw=c117Yaw(q.x-P.x,q.z-P.z);return 1})()');await pad.axis(page,1,-1);let l=await lead();
    for(const end=Date.now()+150000;Date.now()<end;){l=await lead();if(l.lost||l.done&&l.gap<3.1)break;await aim();const st=await ev('HH.islandNight.trace().stuck');if(st>1&&st<2.4)await pad.press(page,pad.A,90);else if(st>2.6)await pad.press(page,pad.Y,300);await page.waitForTimeout(110)}
    await pad.axis(page,1,0);console.log('  meeting',JSON.stringify(l));ok(!l.lost&&l.done&&l.gap<3.3,'Lisuna reaches her where she stops');
    const text=()=>page.locator('#lisunaNight p').textContent(),has=re=>page.waitForFunction(s=>new RegExp(s).test((document.querySelector('#lisunaNight p')?.textContent||'')+' '+(__fix111.ev('HH.acted16&&HH.acted16.page||""')||'')),re,{timeout:40000});
    await has('rope round her other arm');await page.waitForTimeout(1500);await look('scene-hold-still','in the ravine');
    assert.deepEqual(await page.locator('#lisunaNight nav button').allTextContents(),['Hold still.']);await pad.press(page,pad.A,95);await has('“You cut it\\.”');ok(await page.locator('#lisunaNight small').textContent()==='Aulinai','she says it: '+(await text()).replace(/\s+/g,' ').slice(0,160));
    await page.waitForTimeout(1300);await shot('scene-you-cut-it',3);
    const err=await ev(`[PEOPLE16.err,PEOPLEHAIR16.err,STRAND16.err,GARB16.err,CLOTH16.err,LEADSKIN16.err].filter(Boolean)`);ok(!err.length&&!errors.length,'no errors '+err+errors);console.log('ALL PASS');
  }catch(e){bad=true;console.log('FAIL',e.stack||e);if(where)console.log(await where.evaluate(()=>[document.querySelector('#lisunaNight')?.innerText,JSON.stringify(__fix111.ev('HH.islandNight.trace()')).slice(0,900)].join('\n')).catch(x=>String(x)))}clearTimeout(kill);await browser.close().catch(()=>{});server.close();process.exit(bad?1:0)})();
