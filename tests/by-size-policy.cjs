// Screen-space thresholds and the offset used on alternate cloth solver frames.
// Run without a GPU. The rendered comparisons are in tests/by-size.cjs.
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const vm = require('node:vm');
const source = file => readFileSync(require.resolve('../source/main/' + file), 'utf8');
const policy = source('055zzzzzzz8-by-size.js');
function device(userAgent, deviceMemory, touch, search = '') {
  const env = {HH:{}, navigator:{userAgent,deviceMemory}, iosGpu131:/iPhone/.test(userAgent),
    matchMedia:()=>({matches:touch}), location:{search}, gl:{drawingBufferHeight:390}};
  vm.runInNewContext(policy,env);
  return env.HH.bySize16;
}
assert.equal(device('desktop',8,false).on,false);
assert.equal(device('CrOS',8,false).on,true);
assert.equal(device('Android',8,true).on,true);
assert.equal(device('Linux',4,false).on,true);
assert.equal(device('desktop',8,false,'?bysize=1').on,true);
assert.equal(device('iPhone',4,true,'?island=1&bysize=0').on,false);
const Z=device('iPhone',4,true), vp=new Float32Array(16);
vp[5]=1.5;
assert(Z.on && Z.point(vp,.4)<Math.min(Z.hand,Z.whole,Z.cloth,Z.fine));
assert(Z.point(vp,8)>Z.turns && Z.point(vp,12)<Z.lies);
vp[5]=6;
assert(Z.point(vp,8)<Z.hair);
vp[5]=0; vp[9]=6;
assert.equal(Z.point(vp,8),16/(6*390));

// Exercise the actual renderer helper, including a second pass and a teleport.
const cloth=source('055zzz7c-cloth-look.js');
const start=cloth.indexOf('function carryBetweenSteps(');
assert(start>=0);
const world={ISW117:{frame:2}};
const carry=vm.runInNewContext('('+cloth.slice(start,cloth.indexOf('\n  }',start)+4)+')',world);
const p=new Float32Array([1,2,3,4,5,6]), original=p.slice();
const st={init:true,last:[1,0,2],f:1,sim16:[{p,N:2}]}, B=new Float32Array(16);
B[12]=1.125; B[13]=.25; B[14]=2;
carry(st,B,false);
assert.deepEqual([...p],[1.125,2.25,3,4.125,5.25,6]);
const first=p.slice();
carry(st,B,false);
assert.deepEqual(p,first);
carry(st,B,true);
assert.deepEqual(p,original);
st.sat16=true; carry(st,B,false); assert.deepEqual(p,original);
st.sat16=false; B[12]=9; carry(st,B,false); assert.deepEqual(p,original);
console.log('PASS device selection, zoom, close detail, cloth repeat, restore, sitting and teleport');
