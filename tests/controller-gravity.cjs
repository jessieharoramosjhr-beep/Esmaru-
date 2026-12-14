// Simulated standard DualSense in First Light. The raised strip avoids swimming.
// Run with CHROMIUM_PATH set to a local browser, or use Playwright Chromium.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../game');const server=http.createServer((req,res)=>{const f=path.join(root,new URL(req.url,'http://x').pathname);fs.readFile(f,(e,d)=>{res.writeHead(e?404:200,{'Content-Type':f.endsWith('.js')?'text/javascript':f.endsWith('.html')?'text/html':'application/octet-stream'});res.end(e?'':d);});});
(async()=>{let browser;try{await new Promise(r=>server.listen(0,r));browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const ctx=await browser.newContext({viewport:{width:844,height:480},serviceWorkers:'block'});await ctx.addInitScript(()=>{window.__HH_TEST=1;window.__seed=777;localStorage.setItem('hh_clean_launch_1205','2');localStorage.setItem('hh_ws','256');localStorage.setItem('hh_new_ws','256');localStorage.setItem('hh_wy','48');localStorage.setItem('hh_new_wy','48');localStorage.setItem('hh_settings',JSON.stringify({menuWorld94:false,padGuideAuto:false,quality:0,dist:0,reduce:true,cine84:false}));window.__pad={id:'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({value:0,pressed:false,touched:false}))};Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[__pad]});addEventListener('blur',e=>e.stopImmediatePropagation(),true);});const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));const ev=code=>page.evaluate(code=>__fix111.ev(code),code);
 const neutral=async()=>ev(`for(let i=0;i<5;i++)padTick(1/60)`);
 const button=async(i,frames=2)=>{await page.evaluate(i=>__pad.buttons[i]={value:1,pressed:true,touched:true},i);await ev(`for(let i=0;i<${frames};i++)padTick(1/60)`);await page.evaluate(i=>__pad.buttons[i]={value:0,pressed:false,touched:false},i);await neutral();};
 const choose=async(text)=>{await neutral();for(let n=0;n<110;n++){const current=await ev(`PAD.focus?.getAttribute('aria-label')||PAD.focus?.textContent?.trim()||''`);if(current===text||current.startsWith(text)){await button(0);return;}await button(13);}throw Error('Controller could not focus '+text+'; '+await ev(`PAD.focus?.textContent`));};
 await page.goto(`http://localhost:${server.address().port}/index.html`,{timeout:120000});await page.waitForFunction(()=>window.__fix111&&/First Light/.test(document.body.innerText),null,{timeout:120000});await choose('First Light');await page.waitForFunction(()=>__fix111.ev('running'),null,{timeout:120000});for(let i=0;i<5;i++)await button(1);await ev(`closePanel();paused=inMenu=false;S.cine84=false;timeFrozen=true;`);console.log('Started First Light with DualSense Cross and Circle');
const rows=await ev(`(()=>{
closePanel();inMenu=paused=false;timeFrozen=true;
for(let x=14;x<54;x++)for(let z=12;z<=20;z++)for(let y=SEA;y<SY-1;y++)setBlock(x,y,z,y===SEA+10?STONE:AIR);
const rows=[];
for(const fps of [30,60,120]){
 const dt=1/fps, pad=window.__pad;
 const set=(i,on)=>pad.buttons[i]={pressed:on,touched:on,value:+on};
 const run=n=>{for(let i=0;i<n;i++){padTick(dt);updatePlayer(dt);}};
 const reset=()=>{pad.axes.fill(0);Object.assign(P,{x:16.5,z:16.5,y:SEA+11.0001,yaw:-Math.PI/2,pitch:0,vx:0,vy:0,vz:0,onGround:true,inWater:false,flying:false,hp:100,stam:100,energy:100});run(5)};
 reset();const x=P.x,ground=P.y,swim=SW119.swim;
 pad.axes[0]=.035;run(fps/2);const drift=P.x-x,driftZ=P.z-16.5;
 pad.axes[0]=0;pad.axes[1]=-.55;run(fps);const half=P.x-x;
 reset();pad.axes[1]=-1;run(fps);const walk=P.x-x;
 set(10,true);run(1);set(10,false);run(fps-1);const sprint=P.x-x-walk,active=P.sprint;
 pad.axes[1]=0;run(fps);const stopped=!P.sprint&&Math.hypot(P.vx,P.vz)<.02;
 reset();pad.axes[2]=.7;run(5);const look=P.yaw+Math.PI/2;
 reset();set(4,true);run(1);set(4,false);let top=P.y,land=0;
 for(let j=1;j<=fps*2;j++){run(1);top=Math.max(top,P.y);if(!land&&P.onGround)land=(j+1)/fps}
 const jump=top-ground,rest=P.y-ground,released=!inp.jump;
 reset();pad.axes[1]=-1;run(10);set(10,true);run(1);set(10,false);set(4,true);run(1);set(4,false);
 let contact=0,movingPeak=P.y;for(let j=0;j<fps*1.5;j++){run(1);if(P.onGround)contact++;movingPeak=Math.max(P.y,movingPeak)}
 rows.push({fps,contact,swim,ground,ps:PAD.ps,drift,driftZ,half,walk,sprint,active,stopped,look,jump,land,rest,released,movingPeak:movingPeak-ground,landed:P.onGround,hp:P.hp});
}
return rows})()`);
console.log(JSON.stringify(rows));
for(const r of rows){assert(Math.abs(r.drift)+Math.abs(r.driftZ)<.01);assert(r.half>0&&r.half<r.walk);assert(r.walk>0&&r.sprint>r.walk&&r.active&&r.stopped);assert(Math.abs(r.look)>.01);assert(r.jump>1.3&&r.jump<1.4&&r.land>1&&r.land<1.15&&Math.abs(r.rest)<.01&&r.released);assert(r.movingPeak>1.3&&r.landed&&r.hp===100)}
// Verify the actual transient body poses, audio triggers and direction changes.
const motion=await ev(`(()=>{
 const dt=1/60,pad=window.__pad,original=sfx.step;
 let steps=0;
 const run=n=>{for(let i=0;i<n;i++){padTick(dt);updatePlayer(dt)}};
 const set=(i,v)=>pad.buttons[i]={pressed:v,touched:v,value:+v};
 const reset=()=>{pad.axes.fill(0);Object.assign(P,{x:20,z:16,y:SEA+11.0001,yaw:-Math.PI/2,pitch:0,vx:0,vy:0,vz:0,onGround:true,inWater:false,flying:false,stam:100});PK119.fx=null;run(5);steps=0};
 const pose=()=>{
   const A={P0:[0,0,0,0],T1:[0,0,0],H1:[0,0,0],legs:[0,0,0,0],la:0,ra:0,lf:0,rf:0,lz:0,rz:0};
   const ok=pk119Pose(A,{H:1.75},{},{player63:true,spd:0});
   return {ok,knee:Math.min(A.legs[1],A.legs[3]),y:A.P0[0]};
 };
 sfx.step=()=>steps++;
 try{
   reset();run(35);const still=steps;
   pad.axes[1]=-1;run(60);const walking=steps;
   set(10,true);run(1);set(10,false);run(59);const runningSteps=steps-walking;
   const before=P.vx;pad.axes[1]=1;run(1);const braking=P.vx;run(45);const reversal=P.vx;
   reset();set(4,true);run(1);set(4,false);run(28);
   const apex=pose(),airSteps=steps;
   run(42);
   const soft=PK119.fx?.load,landSteps=steps;
   if(PK119.fx)PK119.fx.t=PK119.fx.dur*.28;
   const compression=pose();
   reset();P.onGround=false;P.y+=4;run(65);
   const heavy=PK119.fx?.load;
   if(PK119.fx)PK119.fx.t=PK119.fx.dur*.28;
   const deep=pose();
   return {still,walking,runningSteps,before,braking,reversal,apex,airSteps,soft,landSteps,compression,heavy,deep};
 }finally{sfx.step=original}
})()`);
console.log('Motion',motion);
assert(motion.still===0&&motion.walking>0&&motion.runningSteps>motion.walking);
assert(motion.before>motion.braking&&motion.braking>0&&motion.reversal<0);
assert(motion.apex.ok&&motion.apex.knee<-.3&&motion.airSteps===0);
assert(motion.landSteps===1&&motion.heavy>motion.soft);
assert(motion.deep.y<motion.compression.y&&motion.compression.y<0);
assert.deepStrictEqual(errors,[]);console.log('PASS simulated DualSense movement, sprint jumping and landing');
}finally{if(browser)await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
