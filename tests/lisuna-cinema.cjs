/* The cinema layer (055zzzf, HH.lisunaCinema) in a stubbed world: a decision scene pushes the held camera in along its
   own line of sight, a one-choice scene keeps the still frame, the bite and the true name are heard from inside (the
   mix ducks and comes back), the treeline card gives Dara time to speak, the hold reads the pad, and a line that hurts
   its listener cuts to the listener as the reader reaches it, on the two-shot's side of the line, with a long lens.
   Run: node tests/lisuna-cinema.cjs */
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert');
const src=fs.readFileSync(path.join(__dirname,'..','source/main/055zzzf-lisuna-cinema.js'),'utf8');
let now=0;const hooks=[],rumbles=[],pad={buttons:[{pressed:false}]};
const nav={children:[{},{}]},para={textContent:''},wrap={hidden:false,querySelector:q=>q==='p'?para:nav};
const cam={x:0,y:2,z:5,yaw:0,pitch:-.2};
const ctx={Math,Object,JSON,console,queueMicrotask,S:{volume:1},PAD:{on:true},rumble:(a,b,ms)=>rumbles.push([a,b,ms]),performance:{now:()=>now},padGet:()=>pad,addEventListener(){},
  document:{getElementById:()=>wrap,querySelector:()=>null,createElement:()=>({textContent:''}),head:{appendChild(){}}},
  HH:{on:(n,f)=>hooks.push([n,f]),islandNight:{active:true,begin:()=>({scene(n,v,d){ctx.last=[n,v,d]},mix:{get quiet(){return false}},close(){}})},lisunaTalk:{},lisunaDays:{live:()=>null}},
  cinematicFrame69:()=>cam,camFovY:()=>1,C117:{cast:[]},HSC:1,bodyDims:()=>({H:1.6}),c117Gy:()=>0,lawLOS:()=>true,cameraBlocked63:()=>false};
vm.createContext(ctx);vm.runInContext(src,ctx);
const C=ctx.HH.lisunaCinema,isl=ctx.HH.islandNight.begin();
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
// A decision: the camera moves toward what it looks at (forward is (-sin yaw, sin pitch, -cos yaw)).
isl.scene('Where the goats sleep','Lisuna',0,'grief');await tick();assert.equal(C.debug().scene.decide,true,'two choices: a decision');
let c=ctx.cinematicFrame69();assert.equal(c.z,5,'no push at the first frame');
now=3500;c=ctx.cinematicFrame69();assert.ok(c.z<5&&c.z>4.68&&c.y<2,'halfway in, along the line of sight');
now=9000;c=ctx.cinematicFrame69();assert.ok(Math.abs(Math.hypot(c.x-cam.x,c.y-cam.y,c.z-cam.z)-.32)<1e-6,'0.32 m in at the end');
assert.equal(c.yaw,cam.yaw);assert.equal(ctx.cinematicFrame69(),c,'one reused object');
// One choice: the still frame.
nav.children=[{}];isl.scene('First light','Lisuna',0,'grief');await tick();now=20000;assert.equal(ctx.cinematicFrame69(),cam,'one choice keeps the still frame');
// The panel hidden (a walk): never pushed.
nav.children=[{},{}];isl.scene('The peg','Lisuna',0,'fear');await tick();wrap.hidden=true;now=30000;assert.equal(ctx.cinematicFrame69(),cam,'walks are the player’s');wrap.hidden=false;
// Inside Lisuna: the bite and the name.
isl.scene('The peg','Oren',0,'fear');assert.deepEqual([...C.debug().inner],['bite']);assert.equal(C.ducked,true);assert.equal(isl.mix.quiet,true,'the score goes down too');
isl.scene('The treeline','Dara',0,'grief');assert.equal(ctx.last[2],4.6,'Dara is given time to say it');assert.deepEqual([...C.debug().inner],['bite','name']);
now+=8000;assert.equal(C.ducked,false,'and the island comes back');
// The rope: past 0.55 the pad rumbles, at most three times a second.
C.rope(.4,.1);assert.equal(rumbles.length,0);C.rope(.9,.1);C.rope(.9,.1);assert.equal(rumbles.length,1,'once, then the cooldown');for(let i=0;i<4;i++)C.rope(.9,.1);assert.equal(rumbles.length,2);
// The hold reads the pad.
assert.equal(C.held(),false);pad.buttons[0].pressed=true;assert.equal(C.held(),true);
// Reaction hold: "He asked for you" was the choice, so the cut to Dara comes as the scene opens; the cast stands on the
// x axis, the two-shot camera on the +z side, so the hold must stay on +z, over Lisuna's shoulder, looking at Dara.
nav.children=[{}];para.textContent='She doesn’t look up.\n\n“Did you see him say it, or do you want him to have said it?”';
ctx.C117.cast=[{who:'Lisuna',x:0,y:0,z:0,pose:'watch'},{who:'Dara Wren',x:1.6,y:0,z:0,pose:'watch'}];
const two={x:.8,y:1.6,z:3,yaw:0,pitch:0};ctx.cinematicFrame69=(()=>{const f=ctx.cinematicFrame69;return f})();
cam.x=.8;cam.y=1.6;cam.z=3;cam.yaw=0;cam.pitch=0;
isl.scene('The ferry knot','Dara',0,'guard');await tick();
const t0=now;assert.equal(C.debug().scene.hold.on,'Dara Wren');assert.equal(ctx.cinematicFrame69(),cam,'not before the cut');
now=t0+600;c=ctx.cinematicFrame69();
assert.ok(c!==cam&&c.z>0,'the hold keeps the two-shot side of the line');assert.ok(c.x<0,'over Lisuna’s shoulder');
assert.ok(Math.abs(Math.atan2(-(1.6-c.x),-(0-c.z))-c.yaw)<.03,'looking at Dara');
assert.ok(Math.abs(ctx.camFovY(1.7)-30*Math.PI/180)<.15,'a long lens while it holds');assert.deepEqual([...C.debug().cuts],['The ferry knot → Dara Wren']);
// A line deep in the text waits for the reader: the cut comes at its character index over 16 a second.
para.textContent='x'.repeat(60)+' “Then she isn’t missing. I will move her name.”';ctx.C117.cast=[{who:'Lisuna',x:0,y:0,z:0,pose:'kneel'},{who:'Mira Vale',x:1.2,y:0,z:0,pose:'kneel'}];
isl.scene('The third morning','Ralena',0,'grief');await tick();const t1=now;const h=C.debug().scene.hold;
assert.equal(h.on,'Lisuna');assert.ok(Math.abs(h.at-(para.textContent.search(/I will move/)/16))<.01,'the cut waits for the line');
now=t1+1000;assert.equal(ctx.cinematicFrame69(),cam,'two-shot while she reads up to it');now=t1+h.at*1000+50;assert.notEqual(ctx.cinematicFrame69(),cam,'then the hold on Lisuna');
// Nothing to see from either side: keep the two-shot, never a blind cut.
ctx.lawLOS=()=>false;isl.scene('The long way','Asha',0,'guard');para.textContent='“And Lisuna. I filled this jar from that side this morning.”';await tick();
ctx.C117.cast=[{who:'Lisuna',x:0,y:0,z:0},{who:'Asha Wren',x:1.4,y:0,z:0}];now+=9000;assert.equal(ctx.cinematicFrame69(),cam,'no clear view: the two-shot stays');
ctx.lawLOS=()=>true;
assert.equal(C.err,null);
console.log('ALL PASS the cinema layer: push on decisions, still frames, sound from inside, the name, the hold, the rope, reaction holds');
})().catch(e=>{console.log('FAIL',e.message);process.exit(1)});
