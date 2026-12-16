// Exercise real approach and cancellation without a graphics context.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(path.join(__dirname,'../source/main/055zl-pale-feeding.js'),'utf8');
const e={x:0,y:3,z:0,hp:20,def:{speed:2}},b={cx:3,y:3,cz:0,tid:'body',bodySource63:2,bodyAge63:34};
let clear=true,steps=0;
const noop=()=>{},env={defI:noop,ITEMS:{flesh1195:{}},eatCorpse71:noop,feedLiving71:noop,bondFed72:noop,phCut:noop,phFeedFlesh:noop,
  id71:()=>1,med71:()=>({people:{1:{alive:true,role:'pale'},2:{alive:false,identity:{age:34}}}}),
  identity71:()=>({age:33}),props:[b],waterAt:()=>false,lawLOS:()=>clear,
  steer(actor,x,z,speed){assert.deepEqual([actor,x,z,speed],[e,3,0,1.25]);steps++}};
const api=vm.runInNewContext(src.slice(0,src.indexOf('  const brain=huskBrain'))+'return {begin,control,step,active,reserved}})();PALE_FEEDING',env);
const walk=()=>api.control(e,6,0,0,.05,false,false);
assert.equal(api.begin(e,b).phase,'approach');assert.ok(walk());assert.equal(steps,1);
clear=false;assert.equal(walk(),false);assert.equal(api.reserved.size,0);
clear=true;e.x=2.5;b.y=7;assert.equal(api.begin(e,b),false);
b.y=3;assert.equal(api.begin(e,b).phase,'feeding');e.y=6;api.step(.05);
assert.equal(api.active.size,0);assert.equal(api.reserved.size,0);
console.log('PASS approach, blocked path, vertical separation, cancellation and release');
