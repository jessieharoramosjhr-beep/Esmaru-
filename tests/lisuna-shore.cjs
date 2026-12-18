// node tests/lisuna-shore.cjs — check the actual GLB data and route hooks without generating an island.
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const file = fs.readFileSync('game/models/lisuna/Lisuna-rig.glb');
const g = JSON.parse(file.subarray(20,20+file.readUInt32LE(12)));
const face=g.meshes[0];assert.equal(face.extras.targetNames.length,12);
for(const t of face.primitives[0].targets)assert.ok(g.accessors[t.POSITION].sparse.count>0);
assert.equal(g.skins[0].joints.length,20);
assert.deepEqual(g.animations.map(a=>a.name),['Watch','Retreat']);
const hooks={},route=Array.from({length:32},(_,i)=>({x:0,y:1,z:i+1}));
const HH={on:(id,f)=>hooks[id]=f,shore18:{early:()=>true,state:()=>({land:{x:0,z:0},route})},contact18:{seen:()=>true}};
let draws=0,uploaded=0;
const gl=new Proxy({drawElements:()=>draws++,uniformMatrix4fv:(_,__,m)=>{
  if(m.length===320){assert.ok(m.every(Number.isFinite));uploaded++}
}}, {get:(obj,k)=>obj[k]||(()=>{})});
const context={HH,gl,Blob,TextDecoder,fetch:async()=>({ok:true,arrayBuffer:async()=>file.buffer.slice(file.byteOffset,file.byteOffset+file.length)}),
  createImageBitmap:async()=>({close(){}}),L116:{mk0:()=>({u:{},a:{}})},FOGF:'',running:true,paused:false,
  IN:{},S:{},CINE69:{},CINE84:{},P:{x:0,y:1,z:0},inMenu:false,bmOn:false,lookDir:()=>[0,0,1],extReset(){},
  terrainSupport111:()=>1,sunDir:()=>[0,1,0],mVP:[],camEx:0,camEy:2,camEz:0,enableAttrs(){},restoreProgE(){},frusSphere:()=>true,setFogU(){},
  clamp:(v,a,b)=>Math.max(a,Math.min(v,b))};
const source=fs.readdirSync('source/main');
const read=p=>fs.readFileSync('source/main/'+source.find(f=>f.startsWith(p)),'utf8');
const math=read('010-').split('const HM4=')[1].split('function mM(');
vm.runInNewContext('const HM4='+math[0]+'function mM('+math[1].split('\n')[0]+'\n'+
  read('000-start').match(/function mmul\([^}]+}/)[0]+'\n'+read('031-narr').match(/function c117TRS\([^}]+}/)[0]+'\n'+read('055zzz5-'),context);
const tick=()=>hooks['tick:after'](.05),draw=()=>hooks['drawAmbient:after']({sk:{}});
tick();
setImmediate(()=>{
  assert.equal(HH.lisuna.error,null);
  tick();draw();
  assert.equal(HH.lisuna.state().run,false);
  context.paused=true;for(let i=0;i<50;i++)tick();
  assert.equal(HH.lisuna.state().run,false);context.paused=false;
  for(let i=0;i<45;i++)tick();
  draw();assert.ok(HH.lisuna.state().run&&HH.lisuna.state().z>12);
  assert.equal(HH.lisuna.error,null);assert.equal(draws,6);assert.equal(uploaded,2);
  const save=()=>hooks['extSave:filter']({});
  const saved=save();context.extReset();assert.equal(HH.lisuna.state(),null);
  hooks['extLoad:after'](saved);tick();assert.ok(HH.lisuna.state().z>saved.lisunaShore.z);
  for(let i=0;i<90;i++)tick();
  const left=save();assert.ok(left.lisunaShore.gone);context.extReset();hooks['extLoad:after'](left);tick();draw();
  assert.equal(draws,6);
  console.log('PASS watch, pause, retreat, finite joint matrices, save/load and departure');
});

// Test the actual T-bind upper-arm vector after applying the shore quaternion.
const {shoreShoulder}=vm.runInNewContext(read('055zzz5-').match(/function shoreShoulder[^}]+}/)[0]+';({shoreShoulder})');
for(const side of [-1,1]){
  let lo=Infinity,hi=-Infinity;
  for(let i=0;i<64;i++){
    const q=[];shoreShoulder(q,side,i*Math.PI/32,true);
    const [x,y,z,w]=q,dy=2*side*(x*y+z*w),dz=2*side*(x*z-y*w);
    assert.ok(dy<-.75,'shore elbow below shoulder');
    lo=Math.min(lo,dz);hi=Math.max(hi,dz);
  }
  assert.ok(hi-lo>.9,'shore arm swings in depth');
}
