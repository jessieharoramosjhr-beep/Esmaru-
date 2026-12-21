// Kept and told routes can both reach Ivo. Never use the unmarked strand.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const SX=128,SZ=96,SEA=7,terrainHeights=new Uint8Array(SX*SZ).fill(SEA);
const water=(x,z)=>terrainHeights[x+z*SX]=SEA-1;
for(let x=0;x<SX;x++)for(let z=0;z<=20;z++)water(x,z);
const HH={shore18:{oceanMap:()=>terrainHeights.map(h=>+(h<SEA))}},P={},document={hidden:false,createElement(){return {remove(){}}}};
const env={HH,document,terrainHeights,SX,SZ,SEA,P,SEA119:{gath:[{kind:'pool',x:30.5,z:22.5}]},
  standOK:(x,y,z)=>terrainHeights[x+z*SX]===y-1,c117Gy:()=>SEA+1,g119At:()=>null,C117_BUILD:{}};
vm.runInNewContext(fs.readFileSync('source/main/055zzzu-tide-pools.js','utf8'),env);
const L={start:{x:32,z:29},aulinai:{x:31,z:22}};
for(const kind of [true,false]){
  const p={flags:{},family:{},tod:.53,focus:52},leg={},menu=[];
  let buttons,direct,opts,done=0,lifts=0,splash=0;
  const ui={nav:{append(b){buttons=b}},footer:{},small:{},p:{}};
  const ctx={story:{prep16:p},el:k=>ui[k],direct:d=>direct=d,scene(...args){opts=args[4]},
    island:{observeScene(){},scene(){},observeInput(){},mix:{spill(){splash++},hit(q,miss){if(!miss)lifts++}}}};
  const setup=id=>HH.tidePools16.setup(ctx,p,L,id,()=>true);
  assert.equal(setup('hunt16'),undefined);
  const pool=setup(kind?'dusk':'spring');
  pool.menu(menu,()=>{});menu[0][1]();
  assert.ok(Math.hypot(p.pool.x-L.aulinai.x,p.pool.z-L.aulinai.z)>=32);
  assert.equal(p.route,'pool');Object.assign(P,p.pool);
  assert.equal(pool.tick(leg,true),'pool');
  HH.tidePools16.play(ctx,pool,()=>{},()=>{},()=>done++);
  document.hidden=true;direct.tick(10);assert.equal(splash,0);document.hidden=false;
  for(let n=0;n<100&&direct;n++)direct.tick(.05);
  buttons.onclick();direct.tick(.05);assert.equal(lifts,0);
  for(let n=0;n<600&&direct;n++){
    if(!buttons.disabled&&buttons.textContent.includes('Lift'))direct.input([0,0,0,1],[],null);
    direct.tick(.05);
  }
  assert.equal(direct,null);assert.equal(lifts,3);assert.equal(splash,3);
  opts[kind?0:1][1]();assert.equal(done,1);
  assert.equal(p.family.ivo,kind?1:-1);assert.equal(p.route,'');assert.equal(p.focus,61);
  assert.equal(setup('spring'),undefined);
}
console.log('PASS dry pool outside the first strand, early miss, three lifts, hidden tab and both replies');
