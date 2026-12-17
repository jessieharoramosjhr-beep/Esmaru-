const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const props=[],events=[],P={x:0,y:5,z:0},HH={on(){}};
const ctx={HH,P,props,dayCount:5,randomDNA:()=>({}),lawLOS:()=>true,
  addProp(tid,x,y,z,rot,data){const p={tid,cx:x+.5,cz:z+.5,y,...data};props.push(p);return p},
  toast:(_,text)=>events.push(text),campaignEvent70:()=>{}};
vm.runInNewContext(fs.readFileSync('source/main/055zzza-aulinai.js','utf8'),ctx);
const check=HH.firstStrand.check;
let shore={on:true,firstArrival:1,aulinai:{x:35,y:5,z:0,found:false}};
check({on:true});check(shore);assert.equal(props.length,0);
P.x=29;check(shore);assert.equal(props.length,1);assert.equal(events.length,0);
shore=JSON.parse(JSON.stringify(shore));P.x=35;
ctx.lawLOS=()=>false;check(shore);assert.equal(events.length,0);
ctx.lawLOS=()=>true;check(shore);check(shore);
assert.equal(events.length,1);assert.match(events[0],/flies/);
assert.equal(props.length,1);assert.equal(props[0].dayDied,1);assert.equal(props[0].byPlayer,false);
props.pop();check(JSON.parse(JSON.stringify(shore)));assert.equal(props.length,0);
console.log('PASS unmarked shore, delayed discovery, sight line, decay, no respawn after removal');
