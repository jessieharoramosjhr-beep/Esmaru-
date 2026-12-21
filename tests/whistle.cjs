// Lisuna's whistle (055zzzw) on a synthetic slope: family answer, the water party hears it, a chase she escapes by
// dropping off a ledge they won't take, a fight she loses on strength, and a retry from the moment she was heard.
// Run: node tests/whistle.cjs
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const SX=200,SZ=120,groundY=(x,z)=>x<70?14:10;
const played=[],voice=[];
const env={SX,SZ,groundY,standOK:(x,y,z)=>y===groundY(x,z)+1,waterAt:()=>false,Math,
  c117Gy:(x,z)=>groundY(Math.floor(x),Math.floor(z))+1,c117Yaw:(dx,dz)=>Math.atan2(-dx,-dz),
  lawLOS:()=>true,lisunaTrunkBetween:()=>false,CB:{crouch:false},coll:()=>false,crouch111(c){env.CB.crouch=c},
  P:{x:0,y:15,z:60,yaw:0,vx:0,vz:0,hw:.3,h:1.6},C117_POSE:{},an119Apply(){},
  CBS:{swish(){},punch(){},blunt(){},slash(){}},c117Cast:()=>({}),
  Audio:function(src){this.src=src;this.play=()=>{played.push(this.playbackRate);return null}},
  HH:{closeCombat:{pulse(){}},lisunaVoice:{cue:k=>voice.push(k)}}};
vm.runInNewContext(fs.readFileSync('source/main/055zzzw-whistle.js','utf8'),env);
const {HH,P}=env,W=HH.whistle16;
let age=0,active=false;
const lead={x:20,z:60,yaw:0},rear={x:22,z:60,yaw:0};
const party={lead,rear,active:()=>active,get age(){return age},set age(v){age=v}};
const p={flags:{},family:{},tod:.15,focus:60},L={asha:{x:120,y:11,z:60}};
let saves=0;
const ctx={island:{site:{ridge:{x:40,y:15,z:110}},mix:{add:()=>({})}},scene(t,w,x,m,c){ctx.opts=c;ctx.title=t}};
const w=W.start(ctx,'spring',p,L,party,()=>saves++);
const leg={},none=[],held=new Set(),pad=on=>{const b=[];b[15]=on;return b};
const hold=()=>{for(let i=0;i<8;i++)w.tick(.05,leg,pad(1),held);w.tick(.05,leg,pad(0),held)};

// 1. No one ashore: a meeting call. Ivo (50 m) answers, Asha (120 m) answers later; nobody is warned.
Object.assign(P,{x:40,y:15,z:60});hold();assert.equal(w.whistles(),1);assert.equal(played.length,1);
for(let i=0;i<80;i++)w.tick(.05,leg,none,held);
assert.equal(played.length,3,'Ivo and Asha answered');assert.deepEqual(played.slice(1).sort(),[.91,1.08]);
assert.equal(p.warned16,undefined);assert.equal(w.busy(),false);

// 2. The men are ashore 18 m away: they place the sound. The moment is saved; she is warned family too.
active=true;age=12;for(let i=0;i<90;i++)w.tick(.05,leg,none,held);
hold();assert.equal(w.busy(),true);assert.equal(saves,1);assert.ok(W.chase.snap.x===40&&W.chase.snap.age===12);
// They come up, see her, chase. She runs east and drops four blocks at x=70. They stop at the edge.
let r,phase=new Set(),edgeX=0;P.yaw=Math.atan2(-1,0);
for(let t=0;t<60&&w.busy();t+=.05){
  if(t>1.2){P.x+=4.22*.05;P.y=groundY(Math.floor(P.x),60)+1}
  r=w.tick(.05,leg,none,held);assert.equal(r,undefined,JSON.stringify(w.trace));
  if(w.busy()){phase.add(w.trace.phase);edgeX=Math.max(edgeX,...W.chase.men.map(m=>m.x))}
}
assert.ok(phase.has('chase'));assert.ok(edgeX<70.6,'they would not drop off the ledge: '+edgeX);
assert.ok(p.warned16?.ivo,'a whistle while they are ashore warns Ivo');
assert.equal(w.busy(),false,'she got away');assert.equal(p.flags.heard16,1);
const edge=W.chase;assert.equal(edge,null);

// 3. Heard again; this time she stands and fights. She lands blows and still loses.
Object.assign(P,{x:40,y:15,z:60,yaw:0});lead.x=24;rear.x=26;
hold();assert.equal(w.busy(),true);
let landed=0;
for(let t=0;t<90&&!r;t+=.05){
  const m=W.chase.men.filter(m=>m.down<=0).sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];
  if(m)P.yaw=Math.atan2(-(m.x-P.x),-(m.z-P.z));
  const b=[];b[7]=Math.floor(t/.25)%2===0;b[6]=Math.floor(t/.25)%2===1;
  r=w.tick(.05,leg,b,held);
}
assert.equal(r,'whistleFail');const tr=w.trace;console.log('fight',JSON.stringify(tr));
assert.ok(tr.landed>=2,'she landed blows');assert.ok(['grabbed','killed'].includes(tr.result));

// 4. Mission failed: retry from the moment she was heard.
let back=0;W.resolve(ctx,fn=>fn({}),()=>{},()=>back++);
assert.equal(ctx.title,'Mission failed');ctx.opts[0][1]();
assert.equal(back,1);assert.equal(P.x,40);assert.equal(W.chase.phase,'search');assert.equal(age,W.chase.snap.age);
assert.ok(voice.includes('combat_desperate'));
console.log('PASS family answers, warned while ashore, heard within 45 m, escape off a ledge, real fight lost, retry from the moment heard');
