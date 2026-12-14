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
// Exercise the actual pose pipeline with the player's build and gait.
const walkKeys=await ev(`(()=>{
 const dn=playerDNA(),D=bodyDims(dn,30),o={player63:true,spd:1.35,spd104:1.35};
 const keys=[];
 const write=rig97Write;
 try {
   rig97Write=function(base,L,D,dn,o,A){
     const result=write.apply(this,arguments);
     keys.push([A.kl,A.kr,A.la,A.ra,Array.from(L[8]).every(Number.isFinite)]);
     return result;
   };
   for(let i=0;i<=20;i++){
     const base=new Float32Array(16);setTRS(base,20,P.y,16,0,1,1,1);
     poseBones(base,D,dn,Math.PI*(.5+i/10),1,0,{...o});
   }
 } finally {rig97Write=write}
 return {keys,skip:[{spd:6},{carry63:true},{fight:true},{work:true},{air124:true}].map(x=>walk124Weight(x,1))};
})()`);
assert.deepEqual(walkKeys.skip,[0,0,0,0,0]);
const keys=walkKeys.keys;
assert.equal(keys.length,21);
assert(keys.every(k=>k[4]&&k.slice(0,4).every(Number.isFinite)));
assert(keys[2][0]<keys[0][0]&&keys[2][0]<keys[6][0]);
assert(keys[14][0]<keys[10][0]&&keys[14][0]<keys[18][0]);
assert(keys[4][1]<keys[0][1]&&keys[4][1]<keys[8][1]);
assert(keys[1][2]<keys[1][3]&&keys[11][2]>keys[11][3]);
assert(Math.abs(keys[0][0]-keys[20][0])<.05);
console.log('PASS hand-keyed walk through the player rig');
assert.deepStrictEqual(errors,[]);console.log('PASS simulated DualSense movement, sprint jumping and landing');
}finally{if(browser)await browser.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
