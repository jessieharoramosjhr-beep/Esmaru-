// Use the island's actual pathfinder on a cliff with a walkable staircase beside it.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const read=name=>fs.readFileSync('source/main/'+name+'.js','utf8');
const core=read('000-start-hh-core-and-settings'),nav=read('002-props-furniture-services-workplaces');
const night=read('055zzzb-island-night');
const SX=10,SZ=10,SY=12,world=new Uint8Array(SX*SZ*SY);
const ctx={SX,SZ,SY,world,window:{},roadT:new Uint8Array(SX*SZ),roadG:new Uint8Array(SX*SZ),
  B:[{}, {solid:true}],BID:{},WATER:2,solidAt:(x,y,z)=>world[(y*SZ+z)*SX+x]===1};
vm.runInNewContext([
  core.match(/const IDX=.*$/m)[0],nav.match(/const idxXYZ=.*$/m)[0],
  nav.slice(nav.indexOf('function standOK('),nav.indexOf('const nearGoal=')),
  night.slice(night.indexOf('const dist='),night.indexOf('function begin('))
].join('\n'),ctx);
function stand(x,y,z){
  for(let h=0;h<y;h++)world[(h*SZ+z)*SX+x]=1;
  return {x:x+.5,y:y+.02,z:z+.5};
}
const bottom=stand(3,2,3),top=stand(4,5,3);
const descent=[top,bottom];
assert.equal(ctx.walkableLeg(descent),descent);
const climb=[bottom,top];
assert.equal(ctx.walkableLeg(climb),climb,'isolated destination retained');
const bySteps=[bottom,stand(3,3,4),stand(4,4,4),top];
const solved=ctx.walkableLeg(climb);
assert.deepEqual(Array.from(solved,p=>({...p})),bySteps);
assert.equal(ctx.walkableLeg(solved),solved);
console.log('PASS valid descent preserved, isolated fallback, reverse cliff routed up steps to original destination');
