// The director can restore a duplicate and a visiting relative at the same doorstep.
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../source/main/044-customize-v119-3.js'),'utf8');
const visitor={type:'husk',x:1,z:1,cdna:{uid:39}}, copy={...visitor,cdna:{uid:9119501}};
const H={x:0,z:0,people:['one']}, r={uid:9119501,alive:true};
let deaths=0,spawns=0;
const env={P:{x:0,z:0},ents:[visitor,copy],dayCount:40,phHit(){},phDied(){deaths++},phSpawn(){spawns++},
  PH1195:{hollows:[H],res:{one:r}},PHX:{spawned:new Map([['one',{dead:true,hp:0}]])}};
vm.runInNewContext(src.slice(src.indexOf('function phLive('),src.indexOf('function phDied(')),env);
env.phPopulate();env.phPopulate();
assert.ok(!visitor.dead && copy.dead);
assert.equal(deaths,1);assert.equal(spawns,0);assert.equal(r.died,40);
console.log('PASS visitor survives, duplicate culled, death recorded once and never repopulated');
