/* The canoe: bail (aboard or from the bank, by hand or with a bowl) and patch (a stopgap afloat, sound on the bank),
   all on the Xbox pad. Jessie, 15 Dec: "I don't know what patch and bail does, it doesn't work." docs/CANOE.md
   node tests/canoe-bail.cjs */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../game');const server=http.createServer((req,res)=>{const f=path.join(root,new URL(req.url,'http://x').pathname);fs.readFile(f,(e,d)=>{res.writeHead(e?404:200,{'Content-Type':f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream'});res.end(e?'':d);});});
(async()=>{let browser;try{await new Promise(r=>server.listen(0,r));browser=await chromium.launch({args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const ctx=await browser.newContext({viewport:{width:844,height:480},serviceWorkers:'block'});await ctx.addInitScript(()=>{window.__HH_TEST=1;window.__seed=777;localStorage.setItem('hh_clean_launch_1205','2');localStorage.setItem('hh_ws','256');localStorage.setItem('hh_new_ws','256');localStorage.setItem('hh_wy','48');localStorage.setItem('hh_new_wy','48');localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,padGuideAuto:false,quality:0,dist:0,reduce:true,cine84:false}));window.__xbox={id:'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 02fd)',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({value:0,pressed:false,touched:false}))};Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[__xbox]});addEventListener('blur',e=>e.stopImmediatePropagation(),true);});const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));const ev=code=>page.evaluate(code=>__fix111.ev(code),code);
 const neutral=async()=>ev(`for(let i=0;i<5;i++)padTick(1/60)`);
 const button=async(i,frames=2)=>{await page.evaluate(i=>__xbox.buttons[i]={value:1,pressed:true,touched:true},i);await ev(`for(let i=0;i<${frames};i++)padTick(1/60)`);await page.evaluate(i=>__xbox.buttons[i]={value:0,pressed:false,touched:false},i);await neutral();};
 const choose=async(text)=>{await neutral();for(let n=0;n<110;n++){const current=await ev(`PAD.focus?.getAttribute('aria-label')||PAD.focus?.textContent?.trim()||''`);if(current===text||current.startsWith(text)){await button(0);return;}await button(13);}throw Error('Controller could not focus '+text+'; '+await ev(`PAD.focus?.textContent`));};
 await page.goto(`http://localhost:${server.address().port}/index.html`,{timeout:120000});await page.waitForFunction(()=>window.__fix111&&/First Light/.test(document.body.innerText),null,{timeout:120000});await choose('First Light');await page.waitForFunction(()=>__fix111.ev('running'),null,{timeout:120000});for(let i=0;i<5;i++)await button(1);await ev(`closePanel();paused=inMenu=false;S.cine84=false;timeFrozen=true;`);console.log('Started First Light with Xbox A/B');

 const shots=path.join(__dirname,'..','qa','canoe-bail');fs.mkdirSync(shots,{recursive:true});
 const fails=[],check=(ok,msg)=>{console.log((ok?'PASS ':'FAIL ')+msg);if(!ok)fails.push(msg);};
 const labels=()=>ev(`[...document.querySelectorAll('#screen button, .panel button')].map(b=>(b.getAttribute('aria-label')||b.textContent||'').trim()).filter(Boolean)`);
 const act=async(secs)=>{for(let i=0;i<secs*10;i++){await ev(`actTick(.1);HH.run('tick:after',.1)`);}};
 await ev(`gpEnd();for(let x=145;x<176;x++)for(let z=145;z<176;z++)for(let y=SEA-5;y<SY-1;y++)setBlock(x,y,z,x<=151?(y<=SEA+1?STONE:AIR):(y===SEA-5?STONE:y<=SEA?WATER:AIR));for(let x=145;x<176;x++)for(let z=145;z<176;z++){terrainHeights[x+z*SX]=x<=151?SEA+1:SEA-5;terrainOverrides.set(x+z*SX,terrainHeights[x+z*SX]);}for(const p of props.filter(p=>p.x>=145&&p.x<176&&p.z>=145&&p.z<176))removeProp(p,false);HH.city1205.invalidate();HH.canoe18.install({x:157,z:160,yaw:0,land:{x:151.5,y:SEA+2,z:160}});Object.assign(P,{x:151.5,y:SEA+2.001,z:160,yaw:-Math.PI/2,pitch:0,onGround:true,inWater:false,flying:false,vx:0,vy:0,vz:0});tgtEnt=null;CB.lock=null;CB.swing=null;closePanel();paused=inMenu=false;`);
 // 1. a sound canoe: no patch, no bail offered (nothing to do)
 await ev(`for(const k in inv)inv[k]=0;`);
 await button(3);let L=await labels();console.log('sound canoe panel',JSON.stringify(L));
 check(!L.some(t=>/^Patch|^Bail/.test(t)),'a sound, dry canoe offers neither patch nor bail');
 check(L.some(t=>/^Board the canoe/.test(t)),'and Board is there');
 await choose('Board the canoe');await ev(`for(let i=0;i<12;i++)updatePlayer(.1)`);check(await ev(`HH.canoe18.riding()`),'boarded on the pad');
 // 2. out on the water the hull is holed and the water comes in
 await page.evaluate(()=>__xbox.axes[1]=-1);await ev(`for(let i=0;i<30;i++){padTick(.05);updatePlayer(.05);}`);await page.evaluate(()=>__xbox.axes[1]=0);await neutral();
 await ev(`const b=HH.canoe18.model();b.hp=30;b.flood=.4;`);
 await button(3);L=await labels();console.log('leaking, aboard',JSON.stringify(L));
 await page.screenshot({path:path.join(shots,'1-leaking-aboard.png')});
 check(L.some(t=>/^Bail out the water · 40% · by hand/.test(t)),'aboard a flooding canoe: "Bail out the water" is offered');
 check(L.some(t=>/^Patch the hull · 30% .*stopgap/.test(t)),'aboard: a stopgap patch is offered');
 // bail by hand, aboard, on the pad
 const f0=await ev(`HH.canoe18.model().flood`);await choose('Bail out the water');
 check(await ev(`!!ACT.cur&&/Bailing/.test(ACT.cur.name)`),'bailing starts ('+await ev(`ACT.cur&&ACT.cur.name`)+')');
 await act(3);const f1=await ev(`HH.canoe18.model().flood`);console.log('flood',f0,'->',f1);
 check(f1<f0-.05,'bailing by hand lowers the water while aboard ('+f0.toFixed(2)+' → '+f1.toFixed(2)+')');
 // moving the stick stops it: paddle or bail
 await page.evaluate(()=>__xbox.axes[1]=-1);await ev(`for(let i=0;i<4;i++){padTick(.05);actTick(.05);}`);await page.evaluate(()=>__xbox.axes[1]=0);await neutral();
 check(await ev(`!ACT.cur`),'pushing the stick to paddle stops bailing');
 // stopgap patch aboard with 1 log and 1 rope
 await ev(`inv.log=1;inv.rope=1;`);await button(3);await choose('Patch the hull');await act(7);
 const stop=await ev(`({hp:HH.canoe18.model().hp,log:inv.log||0,rope:inv.rope||0})`);console.log('stopgap',JSON.stringify(stop));
 check(stop.hp===45&&stop.log===0&&stop.rope===0,'the stopgap stops the leak (hull 45%) and uses 1 log and 1 rope');
 const lk=await ev(`HH.canoe18.leakRate()`);check(lk===0,'and no more water comes in');
 // a badly holed hull: hands cannot keep up, and the game says so
 await ev(`const b=HH.canoe18.model();b.hp=8;b.flood=.3;`);await button(3);await choose('Bail out the water');
 const warn=await ev(`[...document.querySelectorAll('#toast, .toast')].map(t=>t.innerText).join(' | ')`);console.log('warn',warn);
 check(/faster than you can throw it out/.test(warn),'a badly holed hull: "It comes in faster than you can throw it out"');
 await ev(`stopAct(false)`);
 // 3. back to the bank and patch it properly: sound again
 await ev(`const b=HH.canoe18.model();b.hp=20;b.flood=.2;`);
 await button(1);await ev(`for(let i=0;i<12;i++)updatePlayer(.1)`);check(await ev(`!HH.canoe18.occupied()`),'stepped ashore');
 await ev(`const b=HH.canoe18.model();Object.assign(P,{x:151.5,y:SEA+2.001,z:b.z,yaw:-Math.PI/2,vx:0,vy:0,vz:0,onGround:true});inv.log=1;inv.rope=1;inv.bowl=1;`);
 console.log('near',await ev(`HH.canoe18.near()`));
 await button(3);L=await labels();console.log('from the bank',JSON.stringify(L));
 await page.waitForTimeout(800);await page.screenshot({path:path.join(shots,'2-from-bank.png')});
 check(L.some(t=>/^Bail out the water · \d+% · with a bowl/.test(t)),'from the bank, with a bowl: bailing with the bowl is offered');
 const g0=await ev(`HH.canoe18.model().flood`);await choose('Bail out the water');await act(1);const g1=await ev(`HH.canoe18.model().flood`);
 check(g0-g1>.06,'the bowl outpaces the leak by more than hands bail at all ('+(g0-g1).toFixed(3)+' in 1 s against the leak, hands .05)');
 await act(4);await ev(`stopAct(false)`);
 await button(3);await choose('Patch the hull');await act(10);
 const fixed=await ev(`({hp:HH.canoe18.model().hp,flood:HH.canoe18.model().flood,log:inv.log||0,rope:inv.rope||0})`);console.log('patched on the bank',JSON.stringify(fixed));
 check(fixed.hp===100&&fixed.flood===0&&fixed.log===0&&fixed.rope===0,'patched on the bank: tipped out, sound and dry again (1 log, 1 rope)');
 await button(3);L=await labels();check(!L.some(t=>/^Patch|^Bail/.test(t)),'and the buttons go away');await button(1);
 await page.waitForTimeout(800);await page.screenshot({path:path.join(shots,'3-sound.png')});
 check(errors.length===0,'no page errors '+errors.slice(0,3).join(' | '));
 console.log(fails.length?'FAILED '+fails.length:'ALL PASS');process.exitCode=fails.length?1:0;
 }finally{if(browser)await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1});
