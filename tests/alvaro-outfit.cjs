/* Álvaro's supplied outfit, the optional cap and changing at the water's reflection (055zt, 055zy), on a standard Xbox
   Gamepad API device. Fixtures only place him on a river bank; Y, D-pad, A, X and B drive the real paths.
   Screenshots: qa/alvaro-outfit/. Run: node tests/alvaro-outfit.cjs  (CHROMIUM_PATH to use another Chromium) */
const {chromium}=require('playwright'),pad=require('./xbox-pad.cjs'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../game'),OUT=path.join(__dirname,'..','qa','alvaro-outfit');fs.mkdirSync(OUT,{recursive:true});
const TYPES={'.js':'text/javascript','.html':'text/html','.json':'application/json','.jpg':'image/jpeg','.png':'image/png'};
const server=http.createServer((req,res)=>{const f=path.join(root,new URL(req.url,'http://x').pathname);fs.readFile(f,(e,d)=>{res.writeHead(e?404:200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream'});res.end(e?'':d);});});
const T=setTimeout(()=>{console.log('TIMEOUT');process.exit(2);},Number(process.env.MAX_MS||1800000));
(async()=>{let browser;try{
 await new Promise(r=>server.listen(0,r));
 browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']});
 const ctx=await browser.newContext({viewport:{width:960,height:540},serviceWorkers:'block'});
 await pad.install(ctx);await ctx.addInitScript(()=>{window.__HH_TEST=1;Element.prototype.requestPointerLock=function(){return Promise.resolve()};window.__seed=777;localStorage.setItem('hh_clean_launch_1205','2');localStorage.setItem('hh_ws','256');localStorage.setItem('hh_new_ws','256');localStorage.setItem('hh_wy','48');localStorage.setItem('hh_new_wy','48');localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,padGuideAuto:false,quality:1,dist:0,reduce:true,cine84:false}));window.__xbox=window.__pad;addEventListener('blur',e=>e.stopImmediatePropagation(),true);});
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error'&&!/favicon|Failed to load resource/.test(m.text()))errors.push(m.text());});
 const ev=code=>page.evaluate(code=>__fix111.ev(code),code);
 const neutral=async()=>ev(`for(let i=0;i<5;i++)padTick(1/60)`);
 const button=async(i,frames=2)=>{await page.evaluate(i=>__xbox.buttons[i]={value:1,pressed:true,touched:true},i);await ev(`for(let i=0;i<${frames};i++)padTick(1/60)`);await page.evaluate(i=>__xbox.buttons[i]={value:0,pressed:false,touched:false},i);await neutral();};
 const choose=async(text)=>{await neutral();for(let n=0;n<110;n++){const current=await ev(`PAD.focus?.getAttribute('aria-label')||PAD.focus?.textContent?.trim()||''`);if(current===text||current.startsWith(text)){await button(0);return;}if(/^More(?: |$)/.test(current))await button(0);else await button(13);}throw Error('Controller could not focus '+text+'; '+await ev(`PAD.focus?.textContent`)+' | visible: '+await page.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.getClientRects().length).map(b=>b.textContent.trim().slice(0,30)).join(' · ')));};
 const frames=n=>page.evaluate(n=>new Promise(r=>{let k=0;const f=()=>++k>=n?r():requestAnimationFrame(f);requestAnimationFrame(f);}),n);
 const shot=async name=>{await frames(3);await page.screenshot({path:path.join(OUT,name+'.png'),timeout:400000}).catch(e=>console.log('   (screenshot skipped: '+e.message.split('\n')[0]+')'));};
 const pass=m=>console.log('PASS '+m);

 await page.goto(`http://localhost:${server.address().port}/index.html`,{timeout:400000});await page.waitForFunction(()=>window.__fix111&&!document.querySelector('#boot110')&&/The Story/.test(document.body.innerText),null,{timeout:400000});
 // The Story opens on Lisuna's film; this one asks for Mateo's landing
 assert.ok(await pad.choose(page,'The Story','#screen'));await page.waitForSelector('#secondKnock',{state:'attached',timeout:60000});await pad.asMateo(page);await page.waitForSelector('#screen [data-own16]',{state:'attached',timeout:60000});await pad.choose(page,'^No','#screen');
 await page.waitForFunction(()=>{try{return __fix111.ev('running')}catch(_){return false}},null,{timeout:400000,polling:150});for(let i=0;i<5;i++)await button(1);await ev(`closePanel();paused=inMenu=false;S.cine84=false;timeFrozen=true;`);
 await page.waitForFunction(()=>window.ALVARO_MESH?.outfitReady||window.ALVARO_MESH?.outfitError,null,{timeout:400000});assert.equal(await ev(`ALVARO_MESH.outfitError`),null);
 await page.waitForFunction(()=>__fix111.ev(`law.outfit==='alvaroMedieval1'`),null,{timeout:30000});
 assert.deepEqual(await ev(`({o:law.outfit,w:law.wardrobe.includes('alvaroMedieval1'),hat:ALVARO_WEAR.state().hat,cast:playerDNA().castId})`),{o:'alvaroMedieval1',w:true,hat:true,cast:'pc.founder'});pass('a new founder wears the medieval outfit with the cap on');

 await ev(`S.camera63='third'`);for(let i=0;i<3;i++)await button(1);await ev(`closePanel();paused=inMenu=false;`);
 let d=await ev(`({o:ALVARO_MESH.outfitDraws,h:ALVARO_MESH.hatDraws})`);await frames(20);let d2=await ev(`({o:ALVARO_MESH.outfitDraws,h:ALVARO_MESH.hatDraws,nat:ALVARO_MESH.clothingVertices||0})`);
 assert.ok(d2.o>d.o&&d2.h>d.h,'outfit and cap drawn in third person '+JSON.stringify([d,d2]));pass('outfit and cap are drawn on his body in third person');
 // the cloth spring: walking forward swings the coat skirt (sway uniform non-zero while moving)
 await page.evaluate(()=>__xbox.axes[1]=-.8);await frames(30);const sw=await ev(`(()=>{const p=ALVARO_MESH.meta&&huProg();const v=gl.getUniform(p.p,p.uSw);return Math.hypot(v[0],v[1],v[2]);})()`);await page.evaluate(()=>__xbox.axes[1]=0);
 assert.ok(sw>.001,'clothing spring moves while walking '+sw);pass('the clothing spring drives the outfit while walking ('+sw.toFixed(4)+')');
 await shot('1-third-person');

 // place him on a river bank (fixture), then the game's guide, Y, and the action menu
 assert.equal(await ev(`ALVARO_WEAR.state().guided`),true);pass('the guide was shown when he first reached water (the landing beach)');await ev(`ALVARO_WEAR.state().guided=false`);
 const bank=await ev(`(()=>{let at=null,best=Infinity;for(let x=3;x<SX-3;x++)for(let z=3;z<SZ-3;z++){const dd=(x-P.x)**2+(z-P.z)**2;if(dd>=best||dd<144)continue;const y=groundY(x,z)+1;if(y<=0||waterAt(x+.5,y+.2,z+.5)||waterAt(x+.5,y-.5,z+.5))continue;if(ALVARO_WEAR.waterSpot({x:x+.5,y,z:z+.5,yaw:0})){best=dd;at=[x+.5,y,z+.5];}}if(!at)throw Error('no river bank');P.x=at[0];P.y=at[1];P.z=at[2];P.vx=P.vz=0;return at;})()`);
 await page.waitForFunction(()=>__fix111.ev('ALVARO_WEAR.state().guided'),null,{timeout:20000}).catch(async e=>{console.log('DEBUG',await ev(`JSON.stringify({run:running,IN:IN.on,bm:bmOn,menu:inMenu,paused,ride:P.riding,hw:P.headWater,hp:P.hp,carry:!!BODY63.carry,ph:BODY63.phase,grap:CB.grap,bath:RIVER_BATH.active,spot:ALVARO_WEAR.waterSpot(),P:[P.x,P.y,P.z],err:ALVARO_WEAR.err})`));throw e;});
 const guide=await ev(`({g:ALVARO_WEAR.state().guided,t:document.getElementById('toast')?.innerText||''})`);
 assert.ok(guide.g&&/Look at your reflection/.test(guide.t)&&/Bathe in the river/.test(guide.t),'guide '+JSON.stringify(guide));pass('the guide explains changing at the reflection or bathing: '+guide.t.replace(/\s+/g,' ').slice(0,160));
 assert.ok(await ev(`actionsFor().some(a=>a.n==='Look at your reflection')`));
 /* Y held lists everything he can do here, a tap does the plainest thing */ await button(3,32);await choose('Look at your reflection');await frames(5);
 assert.equal(await ev(`ALVARO_WEAR.active`),true);assert.equal(await ev(`cv.style.transform`),'scaleX(-1)');pass('Xbox Y opens actions; A on "Look at your reflection" shows his reflection at '+bank.map(v=>v.toFixed(1)));
 await shot('2-reflection-cap-on');
 // look around him: the right stick turns the view, LB/RB come closer and step back
 const cam0=await ev(`cinematicFrame69()`);await page.evaluate(()=>{__xbox.axes[2]=1;});await frames(40);await page.evaluate(()=>{__xbox.axes[2]=0;});await neutral();
 const cam1=await ev(`cinematicFrame69()`),v1=await ev(`ALVARO_WEAR.viewState.orbit`);assert.ok(Math.abs(v1)>.5&&Math.hypot(cam1.x-cam0.x,cam1.z-cam0.z)>.4,'right stick turns the view '+JSON.stringify([cam0,cam1,v1]));await shot('2b-reflection-side');
 await page.evaluate(()=>{__xbox.axes[2]=1;});await frames(60);await page.evaluate(()=>{__xbox.axes[2]=0;});await neutral();await shot('2c-reflection-behind');
 // a finger on the screen turns him too (it threw "Assignment to constant variable" until 25 Dec 2026)
 const o0=await ev(`ALVARO_WEAR.viewState.orbit`);await page.mouse.move(420,150);await page.mouse.down();await page.mouse.move(300,150,{steps:4});await page.mouse.up();/* after a touch the pad counts again once it has been seen at rest (padReady61) */await frames(3);await neutral();const o1=await ev(`ALVARO_WEAR.viewState.orbit`);assert.ok(o1-o0>.4,'a finger drawn across the reflection turns him '+JSON.stringify([o0,o1]));pass('a finger drawn across the reflection turns him by '+(o1-o0).toFixed(2));
 const z0=await ev(`ALVARO_WEAR.viewState.zoom`);await page.evaluate(()=>__xbox.buttons[5]={value:1,pressed:true});await frames(25);await page.evaluate(()=>__xbox.buttons[5]={value:0,pressed:false});await neutral();
 assert.ok(await ev(`ALVARO_WEAR.viewState.zoom`)<z0,'RB comes closer');assert.equal(await ev(`ALVARO_WEAR.active`),true);pass('right stick turns the view around him and RB comes closer (orbit '+v1.toFixed(2)+')');
 await ev(`(ALVARO_WEAR.viewState.orbit=0,ALVARO_WEAR.viewState.zoom=1,1)`);
 // X: the cap off and on
 await button(2);assert.equal(await ev(`ALVARO_WEAR.state().hat`),false);d=await ev(`ALVARO_MESH.hatDraws`);await frames(10);assert.equal(await ev(`ALVARO_MESH.hatDraws`),d);await shot('3-reflection-cap-off');
 await button(2);assert.equal(await ev(`ALVARO_WEAR.state().hat`),true);await frames(5);assert.ok(await ev(`ALVARO_MESH.hatDraws`)>d);pass('Xbox X takes the cap off and puts it back on');
 // D-pad + A: the bathing wrap, then the outfit again
 const list=await ev(`ALVARO_WEAR.choices()`);assert.deepEqual(list.slice(0,2),['alvaroMedieval1','bathRiver1']);assert.ok(list.includes('tunic'),'older wardrobe stays offered '+list);
 await button(13);await button(0);assert.equal(await ev(`law.outfit`),'bathRiver1');assert.equal(await ev(`RIVER_BATH.state().undressed`),true);d=await ev(`ALVARO_MESH.outfitDraws`);await frames(8);assert.equal(await ev(`ALVARO_MESH.outfitDraws`),d);await shot('4-reflection-wrap');pass('D-pad down + A: the bathing wrap');
 await button(12);await button(0);assert.equal(await ev(`law.outfit`),'alvaroMedieval1');assert.equal(await ev(`RIVER_BATH.state().undressed`),false);pass('D-pad up + A: back in the medieval outfit');
 // another wardrobe item, the tunic, uses the older generated clothes
 const ti=list.indexOf('tunic');for(let i=0;i<ti;i++)await button(13);await button(0);assert.equal(await ev(`law.outfit`),'tunic');await frames(8);await shot('5-reflection-tunic');
 for(let i=0;i<ti;i++)await button(12);await button(0);assert.equal(await ev(`law.outfit`),'alvaroMedieval1');pass('older wardrobe items are offered and worn ('+list.join(', ')+')');
 await button(2);assert.equal(await ev(`ALVARO_WEAR.state().hat`),false);
 await button(1);assert.equal(await ev(`ALVARO_WEAR.active`),false);assert.equal(await ev(`cv.style.transform`),'');pass('Xbox B leaves the water');
 await ev(`closePanel();paused=inMenu=false;`);await frames(10);await shot('6-third-person-no-cap');
 // how dirty he is is what is drawn: the default of the oldest light (45 %) used to win over it. What has stuck to him stays until he washes: at the end of the bathing scene (finishing), for the call by itself only begins it (055zn)
 await ev(`(HH.on('drawHumanMesh:after',d=>{if(d&&d.uid===playerDNA().uid)window.__dirt16=gl.getUniform(HU.prog.p,HU.prog.u.uDirt)},{id:'outfitTest:dirt',owner:'claudeB',order:9}),window.__keep16=law.dirt,1)`);
 for(const [d,lo,hi] of [[80,.7,.9],[0,0,.08]]){await ev(d?`(law.dirt=${d},1)`:`(RIVER_BATH.finishing=true,hyg107Wash(P,'water'),RIVER_BATH.finishing=false,1)`);await frames(3);const got=await page.evaluate(()=>window.__dirt16);assert.ok(got>=lo&&got<=hi,'dirt '+d+' is drawn as '+got);}await ev(`(law.dirt=__keep16,1)`);pass('his dirt is drawn as much as there is');

 // river bathing: he wades in, washes in his own linen, and the outfit is back on afterwards
 if(!await ev(`RIVER_BATH.canStart()`))await ev(`(()=>{let at=null,best=Infinity;for(let x=3;x<SX-3;x++)for(let z=3;z<SZ-3;z++){const dd=(x-P.x)**2+(z-P.z)**2;if(dd>=best||dd>9000)continue;const y=groundY(x,z)+1;if(!waterAt(x+.5,y+.1,z+.5))continue;const s=sw119Surface(x+.5,y+.35,z+.5);if(s==null||s-y<.15||s-y>1.4)continue;best=dd;at=[x+.5,y,z+.5]}if(at){P.x=at[0];P.y=at[1]+.02;P.z=at[2];P.vx=P.vy=P.vz=0}return !!at})()`),await frames(4);
 if(await ev(`RIVER_BATH.canStart()`)){await ev(`RIVER_BATH.begin()`);assert.equal(await ev(`RIVER_BATH.active`),true);assert.equal(await ev(`law.outfit`),'bathRiver1');
  await page.waitForFunction(()=>__fix111.ev(`MATEO16.last==='mateo-linen@mateo'`),null,{timeout:60000}).catch(()=>{});assert.equal(await ev(`MATEO16.last`),'mateo-linen@mateo');await shot('7-in-the-river');pass('in the river he washes in his own linen');
  await ev(`RIVER_BATH.end(true)`);assert.equal(await ev(`law.outfit`),'alvaroMedieval1');pass('a river bath restores the medieval outfit');}
 else console.log('SKIP bath: no water to stand in near here');

 // save and reload keep the cap choice and the outfit
 await button(9);await choose('Save game');await page.waitForFunction(()=>__fix111.ev('HH.points1122.list(curSlot).length>0&&!HH.manualSavePending()'),null,{timeout:400000});
 await page.reload({timeout:400000});await page.waitForFunction(()=>window.__fix111&&/Continue/.test(document.body.innerText),null,{timeout:400000});await choose('Continue');await page.waitForFunction(()=>__fix111.ev('running'),null,{timeout:400000});
 assert.deepEqual(await ev(`({o:law.outfit,hat:ALVARO_WEAR.state().hat,guided:ALVARO_WEAR.state().guided})`),{o:'alvaroMedieval1',hat:false,guided:true});pass('save and reload keep the outfit and the cap off');
 assert.deepEqual(errors,[]);console.log('ALL PASS');
}catch(e){console.log('FAIL',e.stack||e);process.exitCode=1;}finally{clearTimeout(T);await browser?.close();server.close();}})();
